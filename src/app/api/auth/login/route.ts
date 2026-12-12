import { NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { comparePassword, signJWT } from "@/lib/auth";
import { extractClientIp, extractDeviceTelemetry } from "@/lib/telemetry";
import { emailService } from "@/services/email.service";

// In-memory sliding window rate-limiter: max 5 failed attempts per 15 minutes per IP
interface RateLimitRecord {
    attempts: number;
    resetAt: number;
    alertSent?: boolean;
    lastAttemptedEmail?: string;
}
const loginRateLimitMap = new Map<string, RateLimitRecord>();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function checkRateLimit(ip: string): {
    allowed: boolean;
    retryAfterSeconds?: number;
    attempts?: number;
    lastAttemptedEmail?: string;
} {
    const now = Date.now();
    const record = loginRateLimitMap.get(ip);

    if (!record || now > record.resetAt) {
        return { allowed: true };
    }

    if (record.attempts >= MAX_ATTEMPTS) {
        const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);
        return {
            allowed: false,
            retryAfterSeconds,
            attempts: record.attempts,
            lastAttemptedEmail: record.lastAttemptedEmail,
        };
    }

    return { allowed: true };
}

function recordFailedAttempt(
    ip: string,
    email?: string
): {
    shouldAlert: boolean;
    attempts: number;
    retryAfterSeconds: number;
} {
    const now = Date.now();
    let record = loginRateLimitMap.get(ip);

    if (!record || now > record.resetAt) {
        record = { attempts: 1, resetAt: now + WINDOW_MS, alertSent: false, lastAttemptedEmail: email };
        loginRateLimitMap.set(ip, record);
    } else {
        record.attempts += 1;
        if (email) record.lastAttemptedEmail = email;
    }

    const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);
    let shouldAlert = false;

    // Dispatch security alert once per lockout window when threshold is reached
    if (record.attempts >= MAX_ATTEMPTS && !record.alertSent) {
        record.alertSent = true;
        shouldAlert = true;
    }

    return { shouldAlert, attempts: record.attempts, retryAfterSeconds };
}

function clearRateLimit(ip: string) {
    loginRateLimitMap.delete(ip);
}

export async function POST(request: Request) {
    const clientIp = extractClientIp(request);
    const rateLimitStatus = checkRateLimit(clientIp);

    if (!rateLimitStatus.allowed) {
        const telemetry = extractDeviceTelemetry(request);
        return NextResponse.json(
            {
                error: `Too many failed login attempts. Please try again in ${rateLimitStatus.retryAfterSeconds} seconds.`,
                rateLimited: true,
                alertData: {
                    attemptedEmail: rateLimitStatus.lastAttemptedEmail || "unknown-client",
                    telemetry,
                    attempts: rateLimitStatus.attempts || MAX_ATTEMPTS,
                    retryAfterSeconds: rateLimitStatus.retryAfterSeconds || 60,
                },
            },
            {
                status: 429,
                headers: { "Retry-After": String(rateLimitStatus.retryAfterSeconds || 60) },
            }
        );
    }

    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
        }

        const users = await db.select().from(adminUsers).where(eq(adminUsers.email, email.trim().toLowerCase())).limit(1);

        if (users.length > 0) {
            const user = users[0];
            let isValid = await comparePassword(password, user.passwordHash);
            if (!isValid && password !== password.trim()) {
                isValid = await comparePassword(password.trim(), user.passwordHash);
            }

            if (isValid) {
                clearRateLimit(clientIp);

                await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id));

                const token = await signJWT({ id: user.id, email: user.email });

                const response = NextResponse.json({ ok: true });
                response.cookies.set("session_token", token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    path: "/",
                    maxAge: 60 * 60 * 24, // 24 hours
                });

                return response;
            }
        }

        const result = recordFailedAttempt(clientIp, email);
        if (result.shouldAlert) {
            const telemetry = extractDeviceTelemetry(request);
            emailService
                .sendRateLimitSecurityAlert({
                    attemptedEmail: email,
                    telemetry,
                    attempts: result.attempts,
                    retryAfterSeconds: result.retryAfterSeconds,
                })
                .catch((err) => console.error("[Security Sentinel] Alert delivery failed:", err));
        }
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    } catch (err) {
        console.error("[Auth API] Login exception:", err);
        return NextResponse.json({ error: "Authentication service error." }, { status: 500 });
    }
}
