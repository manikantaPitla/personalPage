import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { envConfig } from "@/lib/envConfig";
import type { MfaChallengePayload, MfaSetupTokenPayload, SessionPayload, TokenPurpose } from "../types";

const getSecretKey = () => new TextEncoder().encode(envConfig.auth.jwtSecret);

export const SESSION_COOKIE_NAME = "session_token";
export const MFA_CHALLENGE_COOKIE_NAME = "mfa_challenge_token";
export const MFA_SETUP_COOKIE_NAME = "mfa_setup_token";

async function signScopedJWT(payload: Record<string, unknown>, subject: string | number, expiresIn: string): Promise<string> {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(subject))
        .setIssuedAt()
        .setExpirationTime(expiresIn)
        .sign(getSecretKey());
}

async function verifyScopedJWT<T extends { purpose?: string }>(token: string, expectedPurpose: TokenPurpose): Promise<T | null> {
    try {
        const { payload } = await jwtVerify(token, getSecretKey());
        if (payload.purpose !== expectedPurpose) {
            return null;
        }
        return payload as unknown as T;
    } catch {
        return null;
    }
}

export function buildCookieOptions(maxAgeSeconds: number) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        maxAge: maxAgeSeconds,
    };
}

export async function signSessionJWT(payload: { id: number | string; email: string }): Promise<string> {
    return signScopedJWT({ email: payload.email, purpose: "cms_session" }, payload.id, "24h");
}

export async function verifySessionJWT(token: string): Promise<SessionPayload | null> {
    return verifyScopedJWT<SessionPayload>(token, "cms_session");
}

export async function signMfaChallengeJWT(payload: { id: number | string; email: string }): Promise<string> {
    return signScopedJWT({ email: payload.email, purpose: "mfa_challenge" }, payload.id, "5m");
}

export async function verifyMfaChallengeJWT(token: string): Promise<MfaChallengePayload | null> {
    return verifyScopedJWT<MfaChallengePayload>(token, "mfa_challenge");
}

export async function signMfaSetupJWT(payload: { id: number | string; encryptedSecret: string }): Promise<string> {
    return signScopedJWT({ encryptedSecret: payload.encryptedSecret, purpose: "mfa_setup" }, payload.id, "10m");
}

export async function verifyMfaSetupJWT(token: string): Promise<MfaSetupTokenPayload | null> {
    return verifyScopedJWT<MfaSetupTokenPayload>(token, "mfa_setup");
}

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifySessionJWT(token);
}
