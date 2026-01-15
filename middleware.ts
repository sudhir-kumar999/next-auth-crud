import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("sb-token")?.value;
  const { pathname } = req.nextUrl;

  // 🔐 Protect profile route
  if (pathname.startsWith("/profile")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // 🔁 Agar login page pe hai aur already logged in hai
  if (pathname === "/login" && token) {
    return NextResponse.redirect(new URL("/profile", req.url));
  }

  return NextResponse.next();
}

// 🔥 Sirf in routes pe middleware chale
export const config = {
  matcher: ["/profile/:path*", "/login"],
};
