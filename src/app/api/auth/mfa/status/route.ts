import { NextResponse } from "next/server";
import { isMfaEncryptionConfigured } from "@/features/auth/lib/totp";
import { countRemainingRecoveryCodes, getAuthenticatedAdmin } from "@/features/auth/services/auth-mfa.service";

export async function GET() {
    const user = await getAuthenticatedAdmin();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const remainingRecoveryCodes = user.mfaEnabled ? await countRemainingRecoveryCodes(user.id) : 0;

    return NextResponse.json({
        enabled: user.mfaEnabled,
        enabledAt: user.mfaEnabledAt,
        remainingRecoveryCodes,
        encryptionConfigured: isMfaEncryptionConfigured(),
        email: user.email,
    });
}
