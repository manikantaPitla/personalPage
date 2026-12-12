import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { envConfig } from "@/lib/envConfig";
import { cookies } from "next/headers";

const getSecretKey = () => new TextEncoder().encode(envConfig.auth.jwtSecret);

export interface SessionPayload {
    sub: string;
    email: string;
    iat?: number;
    exp?: number;
}

/**
 * Sign a new JWT session token (valid for 24 hours).
 */
export async function signJWT(payload: { id: number | string; email: string }): Promise<string> {
    return new SignJWT({ email: payload.email })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(payload.id))
        .setIssuedAt()
        .setExpirationTime("24h")
        .sign(getSecretKey());
}

/**
 * Verify a JWT session token.
 */
export async function verifyJWT(token: string): Promise<SessionPayload | null> {
    try {
        const { payload } = await jwtVerify(token, getSecretKey());
        return payload as unknown as SessionPayload;
    } catch {
        return null;
    }
}

/**
 * Hash a plaintext password with bcrypt (12 salt rounds).
 */
export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

/**
 * Compare a plaintext password against a stored bcrypt hash.
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

/**
 * Server-side helper to verify current cookie session.
 */
export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;
    if (!token) return null;
    return verifyJWT(token);
}
