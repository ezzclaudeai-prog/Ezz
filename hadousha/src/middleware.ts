import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifyToken } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const session = await verifyToken(req.cookies.get(COOKIE)?.value);
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/chat") && !session) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  if (pathname === "/" && session) {
    return NextResponse.redirect(new URL("/chat", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/chat/:path*"] };
