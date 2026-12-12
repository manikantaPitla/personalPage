import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminRecoveryCodes, adminUsers } from "@/db/schema";
import { comparePassword } from "@/features/auth/lib/jwt";
import { getAuthenticatedAdmin, verifySecondFactor } from "@/features/auth/services/auth-mfa.service";

const disableSchema = z.object({
    password: z.string().min(1),
    code: z.string().min(4).max(32),
    mode: z.enum(["totp", "recovery"]).default("totp"),
});

export async function POST(request: Request) {
    const user = await getAuthenticatedAdmin();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!user.mfaEnabled || !user.mfaSecretEncrypted) {
        return NextResponse.json({ error: "Two-factor authentication is not enabled." }, { status: 400 });
    }

    try {
        const body = disableSchema.parse(await request.json());
        const passwordValid = await comparePassword(body.password, user.passwordHash);
        if (!passwordValid) {
            return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
        }

        const factor = await verifySecondFactor(user, body.code, body.mode);
        if (!factor.ok) {
            return NextResponse.json({ error: body.mode === "recovery" ? "Invalid recovery code." : "Invalid 6-digit authenticator code." }, { status: 401 });
        }

        await db.delete(adminRecoveryCodes).where(eq(adminRecoveryCodes.adminUserId, user.id));
        await db
            .update(adminUsers)
            .set({
                mfaEnabled: false,
                mfaSecretEncrypted: null,
                mfaEnabledAt: null,
                mfaLastUsedStep: null,
            })
            .where(eq(adminUsers.id, user.id));

        return NextResponse.json({ ok: true });
    } catch (err) {
        if (err instanceof z.ZodError) {
            return NextResponse.json({ error: "Password and verification code are required." }, { status: 400 });
        }
        console.error("[Auth API] MFA disable exception:", err);
        return NextResponse.json({ error: "Failed to disable two-factor authentication." }, { status: 500 });
    }
}
