import { NextResponse } from "next/server";
import { buildCookieOptions, MFA_SETUP_COOKIE_NAME, signMfaSetupJWT } from "@/features/auth/lib/jwt";
import { createTotpSetup, encryptMfaSecret, isMfaEncryptionConfigured } from "@/features/auth/lib/totp";
import { getAuthenticatedAdmin } from "@/features/auth/services/auth-mfa.service";

export async function POST() {
    const user = await getAuthenticatedAdmin();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isMfaEncryptionConfigured()) {
        return NextResponse.json({ error: "MFA_ENCRYPTION_KEY is not configured on the server." }, { status: 400 });
    }

    try {
        const setup = await createTotpSetup(user.email);
        const encryptedSecret = encryptMfaSecret(setup.base32Secret);
        const setupToken = await signMfaSetupJWT({ id: user.id, encryptedSecret });

        const response = NextResponse.json({
            qrDataUrl: setup.qrDataUrl,
            manualKey: setup.base32Secret,
            issuer: "Portfolio CMS",
            accountName: user.email,
        });
        response.cookies.set(MFA_SETUP_COOKIE_NAME, setupToken, buildCookieOptions(60 * 10));
        return response;
    } catch (err) {
        console.error("[Auth API] MFA setup exception:", err);
        return NextResponse.json({ error: "Failed to initialize authenticator setup." }, { status: 500 });
    }
}
