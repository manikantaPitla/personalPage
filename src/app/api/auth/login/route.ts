import { NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { comparePassword, signJWT } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Attempt DB admin query
    try {
      const users = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email.trim().toLowerCase()))
        .limit(1);

      if (users.length > 0) {
        const user = users[0];
        const isValid = await comparePassword(password, user.passwordHash);

        if (isValid) {
          // Update last login
          await db
            .update(adminUsers)
            .set({ lastLoginAt: new Date() })
            .where(eq(adminUsers.id, user.id));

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
    } catch (dbError) {
      console.warn("DB authentication unavailable, fallback check:", dbError);
    }

    // Default admin fallback for initial setup before DB migration / seeding
    const fallbackEmail = "admin@manikantapitla.in";
    const fallbackPass = "admin123";
    if (email.trim().toLowerCase() === fallbackEmail && password === fallbackPass) {
      const token = await signJWT({ id: 1, email: fallbackEmail });
      const response = NextResponse.json({ ok: true });
      response.cookies.set("session_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
      return response;
    }

    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  } catch (err) {
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
