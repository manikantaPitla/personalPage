import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const hostname = request.headers.get("host") ?? "";

    // Subdomain rewrite: resume-builder.* → /resume-builder
    if (hostname.startsWith("resume-builder.")) {
        // Avoid rewriting already-internal paths (api routes, _next, etc.)
        if (!pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
            const url = request.nextUrl.clone();
            url.pathname = pathname === "/" ? "/resume-builder" : `/resume-builder${pathname}`;
            return NextResponse.rewrite(url);
        }
        return NextResponse.next();
    }

    // Protect all /cms routes except /cms/login
    if (pathname.startsWith("/cms")) {
        const isLoginPage = pathname === "/cms/login";
        const token = request.cookies.get("session_token")?.value;

        let isAuthenticated = false;
        if (token && process.env.JWT_SECRET) {
            try {
                const secret = new TextEncoder().encode(process.env.JWT_SECRET);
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
    matcher: ["/cms/:path*", "/((?!_next/static|_next/image|favicon.ico).*)"],
};
