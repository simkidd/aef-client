import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE_KEYS,
  PORTAL_COOKIE_KEYS,
} from "./constants/cookies.constants";
import { User } from "./interfaces/user.interface";

const AUTH_PASSTHROUGH_PATHS = [
  "/forgot-password",
  "/reset-password",
  "/verify-otp",
];

function isStaffUser(user: User | null): boolean {
  return Boolean(user?.isStaff || user?.roles?.includes("SUPER_ADMIN"));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();

  const adminToken = request.cookies.get(ADMIN_COOKIE_KEYS.AUTH_TOKEN)?.value;
  const adminUserCookie = request.cookies.get(ADMIN_COOKIE_KEYS.USER)?.value;
  const portalToken = request.cookies.get(PORTAL_COOKIE_KEYS.AUTH_TOKEN)?.value;
  const portalUserCookie = request.cookies.get(PORTAL_COOKIE_KEYS.USER)?.value;
  const certToken = request.cookies.get("aef_cert_portal_token")?.value;

  const parseUser = (raw?: string): User | null => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  };

  const adminUser = parseUser(adminUserCookie);
  const portalUser = parseUser(portalUserCookie);

  // ─── 1. Certificate Portal Subdomain (certificates.*) ─────────────────────
  if (host.startsWith("certificates.")) {
    if (pathname.startsWith("/verify")) {
      return NextResponse.next();
    }
    if (pathname === "/login" || pathname === "/certificate-portal/login") {
      if (certToken) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      const url = request.nextUrl.clone();
      url.pathname = "/certificate-portal/login";
      return NextResponse.rewrite(url);
    }
    if (!certToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (pathname.startsWith("/certificate-portal")) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    url.pathname =
      pathname === "/"
        ? "/certificate-portal"
        : `/certificate-portal${pathname}`;
    return NextResponse.rewrite(url);
  }

  // ─── 2. Admin Subdomain (admin.*) ─────────────────────────────────────────
  if (host.startsWith("admin.")) {
    if (pathname === "/login" || pathname === "/auth/login" || pathname === "/admin-login") {
      if (adminToken && isStaffUser(adminUser)) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      const url = request.nextUrl.clone();
      url.pathname = "/admin-login";
      return NextResponse.rewrite(url);
    }

    if (AUTH_PASSTHROUGH_PATHS.includes(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = `/auth${pathname}`;
      return NextResponse.rewrite(url);
    }

    if (pathname.startsWith("/auth/")) {
      if (adminToken && isStaffUser(adminUser)) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      return NextResponse.next();
    }

    if (!adminToken) {
      const loginUrl = new URL("/login", request.url);
      if (pathname !== "/") {
        loginUrl.searchParams.set("redirect", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }

    if (adminUser && !isStaffUser(adminUser)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const stripped = pathname.replace(/^\/admin/, "") || "/";
      return NextResponse.redirect(new URL(stripped, request.url));
    }

    if (pathname.startsWith("/terminal")) {
      return NextResponse.next();
    }

    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  // ─── 3. Beneficiary Portal Subdomain (portal.*) ───────────────────────────
  if (host.startsWith("portal.")) {
    if (pathname === "/login" || pathname === "/auth/login") {
      if (portalToken && portalUser?.isBeneficiary) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      const url = request.nextUrl.clone();
      url.pathname = "/auth/portal-login";
      return NextResponse.rewrite(url);
    }

    if (
      pathname === "/register" ||
      AUTH_PASSTHROUGH_PATHS.includes(pathname)
    ) {
      const url = request.nextUrl.clone();
      url.pathname = `/auth${pathname}`;
      return NextResponse.rewrite(url);
    }

    if (pathname.startsWith("/auth/")) {
      if (portalToken && portalUser?.isBeneficiary) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      return NextResponse.next();
    }

    if (!portalToken) {
      const loginUrl = new URL("/login", request.url);
      if (pathname !== "/") {
        loginUrl.searchParams.set("redirect", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }

    if (portalUser && portalUser.isStaff && !portalUser.isBeneficiary) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (pathname === "/portal" || pathname.startsWith("/portal/")) {
      const stripped = pathname.replace(/^\/portal/, "") || "/";
      return NextResponse.redirect(new URL(stripped, request.url));
    }

    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/portal" : `/portal${pathname}`;
    return NextResponse.rewrite(url);
  }

  // ─── 4. Root Domain (Path-based fallback) ─────────────────────────────────
  if (pathname.startsWith("/certificate-portal")) {
    if (pathname === "/certificate-portal/login") {
      if (certToken) {
        return NextResponse.redirect(new URL("/certificate-portal", request.url));
      }
      return NextResponse.next();
    }
    if (!certToken) {
      return NextResponse.redirect(
        new URL("/certificate-portal/login", request.url)
      );
    }
    return NextResponse.next();
  }

  const isAuthRoute = pathname.startsWith("/auth") || pathname === "/admin-login";
  const isAdminRoute = pathname.startsWith("/admin");
  const isPortalRoute = pathname.startsWith("/portal");
  const isTerminalRoute = pathname.startsWith("/terminal");

  // Protect Admin & Terminal routes with adminToken
  if ((isAdminRoute || isTerminalRoute) && !adminToken) {
    const loginUrl = new URL("/admin-login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Protect Portal routes with portalToken
  if (isPortalRoute && !portalToken) {
    const loginUrl = new URL("/auth/portal-login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users away from Auth pages
  if (pathname === "/admin-login" && adminToken && isStaffUser(adminUser)) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  if (pathname === "/auth/portal-login" && portalToken && portalUser?.isBeneficiary) {
    return NextResponse.redirect(new URL("/portal", request.url));
  }
  if (isAuthRoute && pathname !== "/admin-login" && pathname !== "/auth/portal-login") {
    if (adminToken && isStaffUser(adminUser)) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (portalToken && portalUser?.isBeneficiary) {
      return NextResponse.redirect(new URL("/portal", request.url));
    }
  }

  // Role scoping
  if ((isAdminRoute || isTerminalRoute) && adminToken && adminUser && !isStaffUser(adminUser)) {
    return NextResponse.redirect(new URL("/admin-login", request.url));
  }
  if (isPortalRoute && portalToken && portalUser && portalUser.isStaff && !portalUser.isBeneficiary) {
    return NextResponse.redirect(new URL("/auth/portal-login", request.url));
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|verify|logos|static).*)",
  ],
};
