import { db } from "@/db";
import { authRateLimits } from "@/db/schema";
import { eq } from "drizzle-orm";

export const AUTH_MAX_ATTEMPTS = 5;
const AUTH_WINDOW_MS = 15 * 60 * 1000;

export interface RateLimitCheckResult {
    allowed: boolean;
    retryAfterSeconds?: number;
    attempts?: number;
    lastAttemptedEmail?: string;
}

export async function checkAuthRateLimit(key: string): Promise<RateLimitCheckResult> {
    const now = new Date();
    const [record] = await db.select().from(authRateLimits).where(eq(authRateLimits.key, key)).limit(1);

    if (!record || now > record.resetAt) {
        return { allowed: true };
    }

    if (record.attempts >= AUTH_MAX_ATTEMPTS) {
        const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt.getTime() - now.getTime()) / 1000));
        return {
            allowed: false,
            retryAfterSeconds,
            attempts: record.attempts,
            lastAttemptedEmail: record.lastAttemptedEmail,
        };
    }

    return { allowed: true };
}

export async function recordAuthFailure(key: string, email?: string): Promise<{ shouldAlert: boolean; attempts: number; retryAfterSeconds: number }> {
    const now = new Date();
    const [existing] = await db.select().from(authRateLimits).where(eq(authRateLimits.key, key)).limit(1);

    if (!existing || now > existing.resetAt) {
        const resetAt = new Date(now.getTime() + AUTH_WINDOW_MS);
        await db
            .insert(authRateLimits)
            .values({
                key,
                attempts: 1,
                resetAt,
                alertSent: false,
                lastAttemptedEmail: email || "",
                updatedAt: now,
            })
            .onConflictDoUpdate({
                target: authRateLimits.key,
                set: {
                    attempts: 1,
                    resetAt,
                    alertSent: false,
                    lastAttemptedEmail: email || "",
                    updatedAt: now,
                },
            });

        return {
            shouldAlert: false,
            attempts: 1,
            retryAfterSeconds: Math.ceil(AUTH_WINDOW_MS / 1000),
        };
    }

    const nextAttempts = existing.attempts + 1;
    const shouldAlert = nextAttempts >= AUTH_MAX_ATTEMPTS && !existing.alertSent;

    await db
        .update(authRateLimits)
        .set({
            attempts: nextAttempts,
            alertSent: existing.alertSent || shouldAlert,
            lastAttemptedEmail: email || existing.lastAttemptedEmail,
            updatedAt: now,
        })
        .where(eq(authRateLimits.key, key));

    return {
        shouldAlert,
        attempts: nextAttempts,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000)),
    };
}

export async function clearAuthRateLimit(key: string): Promise<void> {
    await db.delete(authRateLimits).where(eq(authRateLimits.key, key));
}
