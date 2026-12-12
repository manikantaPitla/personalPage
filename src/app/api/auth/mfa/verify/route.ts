import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { buildCookieOptions, MFA_CHALLENGE_COOKIE_NAME, SESSION_COOKIE_NAME, signSessionJWT, verifyMfaChallengeJWT } from "@/features/auth/lib/jwt";
import { AUTH_MAX_ATTEMPTS, checkAuthRateLimit, clearAuthRateLimit, recordAuthFailure } from "@/features/auth/lib/rate-limit";
import { extractClientIp, extractDeviceTelemetry } from "@/features/auth/lib/telemetry";
import { countRemainingRecoveryCodes, verifySecondFactor } from "@/features/auth/services/auth-mfa.service";
import { emailService } from "@/services/email.service";

const verifySchema = z.object({
    code: z.string().min(4).max(32),
    mode: z.enum(["totp", "recovery"]).default("totp"),
});

export async function POST(request: Request) {
    const clientIp = extractClientIp(request);
    const rateLimitKey = `mfa:${clientIp}`;
    const rateLimitStatus = await checkAuthRateLimit(rateLimitKey);

    if (!rateLimitStatus.allowed) {
        const telemetry = extractDeviceTelemetry(request);
        return NextResponse.json(
            {
                error: `Too many failed verification attempts. Please try again in ${rateLimitStatus.retryAfterSeconds} seconds.`,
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
        const cookieStore = await cookies();
        const challengeToken = cookieStore.get(MFA_CHALLENGE_COOKIE_NAME)?.value;
        if (!challengeToken) {
            return NextResponse.json({ error: "Verification session expired. Please sign in again." }, { status: 401 });
        }

        const challenge = await verifyMfaChallengeJWT(challengeToken);
        if (!challenge) {
            return NextResponse.json({ error: "Verification session expired. Please sign in again." }, { status: 401 });
        }

        const body = verifySchema.parse(await request.json());
        const [user] = await db
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.id, Number(challenge.sub)))
            .limit(1);

        if (!user || !user.mfaEnabled || !user.mfaSecretEncrypted) {
            return NextResponse.json({ error: "Two-factor authentication is not configured for this account." }, { status: 400 });
        }

        const result = await verifySecondFactor(user, body.code, body.mode);
        if (!result.ok) {
            const failure = await recordAuthFailure(rateLimitKey, user.email);
            if (failure.shouldAlert) {
                const telemetry = extractDeviceTelemetry(request);
                emailService
                    .sendRateLimitSecurityAlert({
                        attemptedEmail: user.email,
                        telemetry,
                        attempts: failure.attempts,
                        retryAfterSeconds: failure.retryAfterSeconds,
                    })
                    .catch((err) => console.error("[Security Sentinel] Alert delivery failed:", err));
            }

            return NextResponse.json(
                {
                    error: body.mode === "recovery" ? "Invalid or already used recovery code." : "Invalid 6-digit authentication code.",
                },
                { status: 401 }
            );
        }

        await clearAuthRateLimit(rateLimitKey);

        await db
            .update(adminUsers)
            .set({
                lastLoginAt: new Date(),
                ...(typeof result.matchedStep === "number" ? { mfaLastUsedStep: result.matchedStep } : {}),
            })
            .where(eq(adminUsers.id, user.id));

        const sessionToken = await signSessionJWT({ id: user.id, email: user.email });
        const remainingRecoveryCodes = result.usedRecoveryCode ? await countRemainingRecoveryCodes(user.id) : undefined;

        const response = NextResponse.json({
            ok: true,
            usedRecoveryCode: Boolean(result.usedRecoveryCode),
            remainingRecoveryCodes,
        });
        response.cookies.set(SESSION_COOKIE_NAME, sessionToken, buildCookieOptions(60 * 60 * 24));
        response.cookies.set(MFA_CHALLENGE_COOKIE_NAME, "", buildCookieOptions(0));
        return response;
    } catch (err) {
        if (err instanceof z.ZodError) {
            return NextResponse.json({ error: "Please enter a valid verification code." }, { status: 400 });
        }
        console.error("[Auth API] MFA verify exception:", err);
        return NextResponse.json({ error: "Verification service error." }, { status: 500 });
    }
}
