import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const hostname = request.headers.get("host") ?? "";

    if (hostname.startsWith("resume-builder.")) {
        if (!pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
            const url = request.nextUrl.clone();
            url.pathname = pathname === "/" ? "/resume-builder" : `/resume-builder${pathname}`;
            return NextResponse.rewrite(url);
        }
        return NextResponse.next();
    }

    if (pathname.startsWith("/cms")) {
        const isLoginPage = pathname === "/cms/login";
        const token = request.cookies.get("session_token")?.value;

        let isAuthenticated = false;
        if (token && process.env.JWT_SECRET) {
            try {
                const secret = new TextEncoder().encode(process.env.JWT_SECRET);
                const { payload } = await jwtVerify(token, secret);
                isAuthenticated = payload.purpose === "cms_session";
            } catch {
                isAuthenticated = false;
            }
        }

        if (isLoginPage && isAuthenticated) {
            return NextResponse.redirect(new URL("/cms", request.url));
        }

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
