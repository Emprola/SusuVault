import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "susuvault_session";
const AUTH_ROUTES = new Set(["/login", "/signup", "/welcome"]);
const PROTECTED_PREFIXES = ["/dashboard", "/circles", "/wallet", "/profile"];

async function hasValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const authSecret = process.env.AUTH_SECRET;
  if (!authSecret || authSecret.length < 32) return false;

  try {
    const secretKey = new TextEncoder().encode(authSecret);
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    return typeof payload.sub === "string" && payload.sub.length > 0;
  } catch {
    return false;
  }
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const authenticated = await hasValidSession(token);

  if (AUTH_ROUTES.has(pathname)) {
    if (authenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (isProtectedPath(pathname) && !authenticated) {
    const loginUrl = new URL("/login", request.url);
    const nextPath = `${pathname}${search}`;
    loginUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/signup",
    "/welcome",
    "/dashboard/:path*",
    "/circles/:path*",
    "/wallet/:path*",
    "/profile/:path*",
  ],
};
