import { NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
    buildCookieOptions,
    comparePassword,
    MFA_CHALLENGE_COOKIE_NAME,
    SESSION_COOKIE_NAME,
    signMfaChallengeJWT,
    signSessionJWT,
} from "@/features/auth/lib/jwt";
import { AUTH_MAX_ATTEMPTS, checkAuthRateLimit, clearAuthRateLimit, recordAuthFailure } from "@/features/auth/lib/rate-limit";
import { extractClientIp, extractDeviceTelemetry } from "@/features/auth/lib/telemetry";
import { emailService } from "@/services/email.service";

export async function POST(request: Request) {
    const clientIp = extractClientIp(request);
    const rateLimitKey = `login:${clientIp}`;
    const rateLimitStatus = await checkAuthRateLimit(rateLimitKey);

    if (!rateLimitStatus.allowed) {
        const telemetry = extractDeviceTelemetry(request);
        return NextResponse.json(
            {
                error: `Too many failed login attempts. Please try again in ${rateLimitStatus.retryAfterSeconds} seconds.`,
                rateLimited: true,
                alertData: {
                    attemptedEmail: rateLimitStatus.lastAttemptedEmail || "unknown-client",
                    telemetry,
                    attempts: rateLimitStatus.attempts || AUTH_MAX_ATTEMPTS,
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
                await clearAuthRateLimit(rateLimitKey);

                if (user.mfaEnabled && user.mfaSecretEncrypted) {
                    const challengeToken = await signMfaChallengeJWT({ id: user.id, email: user.email });
                    const response = NextResponse.json({ ok: true, mfaRequired: true });
                    response.cookies.set(MFA_CHALLENGE_COOKIE_NAME, challengeToken, buildCookieOptions(60 * 5));
                    response.cookies.set(SESSION_COOKIE_NAME, "", buildCookieOptions(0));
                    return response;
                }

                await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id));

                const token = await signSessionJWT({ id: user.id, email: user.email });
                const response = NextResponse.json({ ok: true, mfaRequired: false });
                response.cookies.set(SESSION_COOKIE_NAME, token, buildCookieOptions(60 * 60 * 24));
                response.cookies.set(MFA_CHALLENGE_COOKIE_NAME, "", buildCookieOptions(0));

                return response;
            }
        }

        const result = await recordAuthFailure(rateLimitKey, email);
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
