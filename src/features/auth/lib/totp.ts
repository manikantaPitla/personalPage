import crypto from "node:crypto";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

const TOTP_ISSUER = "Portfolio CMS";
const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function getEncryptionKey(): Buffer {
    const raw = (process.env.MFA_ENCRYPTION_KEY || "").trim();
    if (!raw) {
        throw new Error("MFA_ENCRYPTION_KEY is not configured. Add a 64-character hex secret to your environment variables.");
    }

    if (/^[0-9a-fA-F]{64}$/.test(raw)) {
        return Buffer.from(raw, "hex");
    }

    const decoded = Buffer.from(raw, "base64");
    if (decoded.length === 32) {
        return decoded;
    }

    throw new Error("MFA_ENCRYPTION_KEY must be a 64-character hex string or a 32-byte base64 key.");
}

export function isMfaEncryptionConfigured(): boolean {
    try {
        getEncryptionKey();
        return true;
    } catch {
        return false;
    }
}

export function encryptMfaSecret(base32Secret: string): string {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(base32Secret, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptMfaSecret(payload: string): string {
    const parts = payload.split(":");
    if (parts.length !== 3) {
        throw new Error("Malformed encrypted MFA secret.");
    }
    const [ivHex, tagHex, dataHex] = parts;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]);
    return decrypted.toString("utf8");
}

function createTotpInstance(base32Secret: string, label: string): OTPAuth.TOTP {
    return new OTPAuth.TOTP({
        issuer: TOTP_ISSUER,
        label,
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(base32Secret),
    });
}

export async function createTotpSetup(email: string): Promise<{
    base32Secret: string;
    otpauthUrl: string;
    qrDataUrl: string;
}> {
    const secret = new OTPAuth.Secret({ size: 20 });
    const totp = createTotpInstance(secret.base32, email);
    const otpauthUrl = totp.toString();
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl, {
        width: 240,
        margin: 2,
        color: {
            dark: "#09090b",
            light: "#ffffff",
        },
    });

    return {
        base32Secret: secret.base32,
        otpauthUrl,
        qrDataUrl,
    };
}

export function verifyTotpToken(base32Secret: string, rawCode: string, label: string, lastUsedStep?: number | null): { valid: boolean; matchedStep?: number } {
    const normalized = rawCode.replace(/[\s-]+/g, "");
    if (!/^\d{6}$/.test(normalized)) {
        return { valid: false };
    }

    const totp = createTotpInstance(base32Secret, label);
    const timestamp = Date.now();
    const delta = totp.validate({
        token: normalized,
        timestamp,
        window: 1,
        afterCounter: typeof lastUsedStep === "number" ? lastUsedStep : undefined,
    });

    if (delta === null) {
        return { valid: false };
    }

    const matchedStep = OTPAuth.TOTP.counter({ period: 30, timestamp }) + delta;
    return { valid: true, matchedStep };
}

export function normalizeRecoveryCode(code: string): string {
    return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function generateRecoveryCodes(count = 8): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
        const bytes = crypto.randomBytes(8);
        let raw = "";
        for (let j = 0; j < 8; j++) {
            raw += RECOVERY_ALPHABET[bytes[j] % RECOVERY_ALPHABET.length];
        }
        codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`);
    }
    return codes;
}

export function hashRecoveryCode(code: string): string {
    const key = getEncryptionKey();
    const normalized = normalizeRecoveryCode(code);
    return crypto.createHmac("sha256", key).update(normalized).digest("hex");
}

export function verifyRecoveryCodeDigest(rawCode: string, storedHex: string): boolean {
    const normalized = normalizeRecoveryCode(rawCode);
    if (normalized.length < 6) return false;
    const candidateHex = hashRecoveryCode(normalized);
    const a = Buffer.from(candidateHex, "hex");
    const b = Buffer.from(storedHex, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}
