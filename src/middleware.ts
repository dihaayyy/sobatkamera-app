import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/redirect";

// Halaman yang wajib login
const PROTECTED_PATHS = [
  "/orders",
  "/cart",
  "/wishlist",
  "/chat",
  "/complaints",
  "/reviews",
  "/notifications",
  "/store",
  "/settings",
  "/admin",
];

// Halaman yang hanya untuk admin
const ADMIN_PATHS = ["/admin"];

// Halaman yang tidak perlu dibuka lagi kalau sudah login
const GUEST_ONLY_PATHS = ["/login", "/register"];

type TokenPayload = { userId: string; role: "USER" | "ADMIN"; exp?: number };

const matches = (pathname: string, paths: string[]) =>
  paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

// Membaca isi JWT TANPA memverifikasi tanda tangannya (secret hanya ada di backend).
// Cukup untuk mengarahkan halaman; keamanan data tetap dijaga backend yang
// memverifikasi token di setiap request API.
function readToken(token: string | undefined): TokenPayload | null {
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as TokenPayload;
    if (payload.exp && payload.exp * 1000 <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const rawToken = request.cookies.get("auth_token")?.value;
  const user = readToken(rawToken);

  // Belum login (atau token kedaluwarsa) membuka halaman terlindungi → ke login
  if (!user && matches(pathname, PROTECTED_PATHS)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", `${pathname}${search}`);
    const response = NextResponse.redirect(loginUrl);
    // Bersihkan cookie token yang kedaluwarsa/rusak
    if (rawToken) {
      response.cookies.delete("auth_token");
      response.cookies.delete("user_data");
    }
    return response;
  }

  // Bukan admin membuka halaman admin → ke beranda
  if (user && user.role !== "ADMIN" && matches(pathname, ADMIN_PATHS)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Sudah login membuka /login atau /register → ke tujuan semula atau beranda
  if (user && matches(pathname, GUEST_ONLY_PATHS)) {
    const target = safeRedirectPath(request.nextUrl.searchParams.get("redirect"));
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Middleware hanya jalan di halaman yang relevan, bukan di aset statis
  matcher: [
    "/login",
    "/register",
    "/orders/:path*",
    "/cart/:path*",
    "/wishlist/:path*",
    "/chat/:path*",
    "/complaints/:path*",
    "/reviews/:path*",
    "/notifications/:path*",
    "/store/:path*",
    "/settings/:path*",
    "/admin/:path*",
  ],
};
