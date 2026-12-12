import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { adminRecoveryCodes, adminUsers } from "@/db/schema";
import { getSession } from "../lib/jwt";
import { decryptMfaSecret, generateRecoveryCodes, hashRecoveryCode, verifyRecoveryCodeDigest, verifyTotpToken } from "../lib/totp";

export async function getAuthenticatedAdmin() {
    const session = await getSession();
    if (!session) return null;
    const [user] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, Number(session.sub)))
        .limit(1);
    return user || null;
}

export async function replaceRecoveryCodes(adminUserId: number, count = 8): Promise<string[]> {
    const plainCodes = generateRecoveryCodes(count);
    await db.delete(adminRecoveryCodes).where(eq(adminRecoveryCodes.adminUserId, adminUserId));
    await db.insert(adminRecoveryCodes).values(
        plainCodes.map((code) => ({
            adminUserId,
            codeHash: hashRecoveryCode(code),
        }))
    );
    return plainCodes;
}

export async function countRemainingRecoveryCodes(adminUserId: number): Promise<number> {
    const rows = await db
        .select({ id: adminRecoveryCodes.id })
        .from(adminRecoveryCodes)
        .where(and(eq(adminRecoveryCodes.adminUserId, adminUserId), isNull(adminRecoveryCodes.usedAt)));
    return rows.length;
}

export async function consumeRecoveryCode(adminUserId: number, rawCode: string): Promise<boolean> {
    const unusedRows = await db
        .select()
        .from(adminRecoveryCodes)
        .where(and(eq(adminRecoveryCodes.adminUserId, adminUserId), isNull(adminRecoveryCodes.usedAt)));

    const matched = unusedRows.find((row) => verifyRecoveryCodeDigest(rawCode, row.codeHash));
    if (!matched) {
        return false;
    }

    const updated = await db
        .update(adminRecoveryCodes)
        .set({ usedAt: new Date() })
        .where(and(eq(adminRecoveryCodes.id, matched.id), isNull(adminRecoveryCodes.usedAt)))
        .returning({ id: adminRecoveryCodes.id });

    return updated.length > 0;
}

export async function verifySecondFactor(
    user: {
        id: number;
        email: string;
        mfaEnabled: boolean;
        mfaSecretEncrypted: string | null;
        mfaLastUsedStep: number | null;
    },
    code: string,
    mode: "totp" | "recovery" = "totp"
): Promise<{ ok: boolean; matchedStep?: number; usedRecoveryCode?: boolean }> {
    if (!user.mfaEnabled || !user.mfaSecretEncrypted) {
        return { ok: false };
    }

    if (mode === "recovery") {
        const consumed = await consumeRecoveryCode(user.id, code);
        return consumed ? { ok: true, usedRecoveryCode: true } : { ok: false };
    }

    const secret = decryptMfaSecret(user.mfaSecretEncrypted);
    const result = verifyTotpToken(secret, code, user.email, user.mfaLastUsedStep);
    if (!result.valid) {
        return { ok: false };
    }

    return { ok: true, matchedStep: result.matchedStep };
}
