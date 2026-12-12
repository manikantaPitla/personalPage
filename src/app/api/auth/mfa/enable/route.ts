import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { buildCookieOptions, comparePassword, MFA_SETUP_COOKIE_NAME, verifyMfaSetupJWT } from "@/features/auth/lib/jwt";
import { decryptMfaSecret, verifyTotpToken } from "@/features/auth/lib/totp";
import { getAuthenticatedAdmin, replaceRecoveryCodes } from "@/features/auth/services/auth-mfa.service";

const enableSchema = z.object({
    password: z.string().min(1),
    code: z.string().min(6).max(12),
});

export async function POST(request: Request) {
    const user = await getAuthenticatedAdmin();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const cookieStore = await cookies();
        const setupToken = cookieStore.get(MFA_SETUP_COOKIE_NAME)?.value;
        if (!setupToken) {
            return NextResponse.json({ error: "Setup session expired. Please generate a new QR code." }, { status: 400 });
        }

        const setup = await verifyMfaSetupJWT(setupToken);
        if (!setup || Number(setup.sub) !== user.id) {
            return NextResponse.json({ error: "Invalid setup session. Please start enrollment again." }, { status: 400 });
        }

        const body = enableSchema.parse(await request.json());
        const passwordValid = await comparePassword(body.password, user.passwordHash);
        if (!passwordValid) {
            return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
        }

        const base32Secret = decryptMfaSecret(setup.encryptedSecret);
        const totpResult = verifyTotpToken(base32Secret, body.code, user.email);
        if (!totpResult.valid) {
            return NextResponse.json({ error: "Invalid 6-digit code. Check your authenticator app clock and try again." }, { status: 400 });
        }

        const recoveryCodes = await replaceRecoveryCodes(user.id, 8);
        await db
            .update(adminUsers)
            .set({
                mfaEnabled: true,
                mfaSecretEncrypted: setup.encryptedSecret,
                mfaEnabledAt: new Date(),
                mfaLastUsedStep: totpResult.matchedStep ?? null,
            })
            .where(eq(adminUsers.id, user.id));

        const response = NextResponse.json({ ok: true, recoveryCodes });
        response.cookies.set(MFA_SETUP_COOKIE_NAME, "", buildCookieOptions(0));
        return response;
    } catch (err) {
        if (err instanceof z.ZodError) {
            return NextResponse.json({ error: "Password and 6-digit verification code are required." }, { status: 400 });
        }
        console.error("[Auth API] MFA enable exception:", err);
        return NextResponse.json({ error: "Failed to enable two-factor authentication." }, { status: 500 });
    }
}
