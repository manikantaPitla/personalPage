import { NextResponse } from "next/server";
import { buildCookieOptions, MFA_CHALLENGE_COOKIE_NAME, MFA_SETUP_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/features/auth/lib/jwt";

export async function POST() {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, "", buildCookieOptions(0));
    response.cookies.set(MFA_CHALLENGE_COOKIE_NAME, "", buildCookieOptions(0));
    response.cookies.set(MFA_SETUP_COOKIE_NAME, "", buildCookieOptions(0));
    return response;
}
