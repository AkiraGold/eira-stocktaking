import { NextResponse } from "next/server";

/**
 * Belt-and-suspenders: /api (except auth) needs auth_token cookie or Authorization.
 * Real ACL still lives in eira-api.
 */
export function proxy(request) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/")) return NextResponse.next();
  if (pathname === "/api/auth" || pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader) return NextResponse.next();

  const cookie = request.headers.get("cookie") || "";
  if (/(?:^|;\s*)auth_token=/.test(cookie)) return NextResponse.next();

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export const config = {
  matcher: ["/api/:path*"],
};
