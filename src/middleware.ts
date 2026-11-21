import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all /cms routes except /cms/login
  if (pathname.startsWith("/cms")) {
    const isLoginPage = pathname === "/cms/login";
    const token = request.cookies.get("session_token")?.value;

    let isAuthenticated = false;
    if (token) {
      try {
        const secret = new TextEncoder().encode(
          process.env.JWT_SECRET || "dev-fallback-secret-please-set-jwt-secret-in-env"
        );
        await jwtVerify(token, secret);
        isAuthenticated = true;
      } catch {
        isAuthenticated = false;
      }
    }

    // If trying to access login page while already authenticated, go to dashboard
    if (isLoginPage && isAuthenticated) {
      return NextResponse.redirect(new URL("/cms", request.url));
    }

    // If trying to access protected CMS page without valid session, go to login
    if (!isLoginPage && !isAuthenticated) {
      const loginUrl = new URL("/cms/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cms/:path*"],
};
