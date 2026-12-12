import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { comparePassword } from "@/features/auth/lib/jwt";
import { getAuthenticatedAdmin, replaceRecoveryCodes, verifySecondFactor } from "@/features/auth/services/auth-mfa.service";

const regenerateSchema = z.object({
    password: z.string().min(1),
    code: z.string().min(6).max(12),
});

export async function POST(request: Request) {
    const user = await getAuthenticatedAdmin();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!user.mfaEnabled || !user.mfaSecretEncrypted) {
        return NextResponse.json({ error: "Enable two-factor authentication first." }, { status: 400 });
    }

    try {
        const body = regenerateSchema.parse(await request.json());
        const passwordValid = await comparePassword(body.password, user.passwordHash);
        if (!passwordValid) {
            return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
        }

        const factor = await verifySecondFactor(user, body.code, "totp");
        if (!factor.ok) {
            return NextResponse.json({ error: "Invalid 6-digit authenticator code." }, { status: 401 });
        }

        if (typeof factor.matchedStep === "number") {
            await db.update(adminUsers).set({ mfaLastUsedStep: factor.matchedStep }).where(eq(adminUsers.id, user.id));
        }

        const recoveryCodes = await replaceRecoveryCodes(user.id, 8);
        return NextResponse.json({ ok: true, recoveryCodes });
    } catch (err) {
        if (err instanceof z.ZodError) {
            return NextResponse.json({ error: "Password and 6-digit authenticator code are required." }, { status: 400 });
        }
        console.error("[Auth API] Recovery codes regeneration exception:", err);
        return NextResponse.json({ error: "Failed to regenerate recovery codes." }, { status: 500 });
    }
}
