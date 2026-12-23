export const ADMIN_COOKIE_KEYS = {
  AUTH_TOKEN: "aef_admin_auth_token",
  REFRESH_TOKEN: "aef_admin_refresh_token",
  USER: "aef_admin_user",
} as const;

export const PORTAL_COOKIE_KEYS = {
  AUTH_TOKEN: "aef_portal_auth_token",
  REFRESH_TOKEN: "aef_portal_refresh_token",
  USER: "aef_portal_user",
} as const;

export const COOKIE_KEYS = {
  AUTH_TOKEN: "aef_auth_token",
  REFRESH_TOKEN: "aef_refresh_token",
  USER: "aef_user",
  THEME: "aef_theme",
} as const;

export const AUTH_COOKIE_NAME = COOKIE_KEYS.AUTH_TOKEN;
export const REFRESH_COOKIE_NAME = COOKIE_KEYS.REFRESH_TOKEN;
export const USER_COOKIE_NAME = COOKIE_KEYS.USER;
export const THEME_COOKIE_NAME = COOKIE_KEYS.THEME;

export type AuthCookieScope = "ADMIN" | "PORTAL";

export function resolveCookieScope(
  host: string,
  pathname: string,
): AuthCookieScope {
  const h = host.toLowerCase();
  if (
    h.startsWith("admin.") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/terminal") ||
    pathname.startsWith("/admin-login")
  ) {
    return "ADMIN";
  }
  return "PORTAL";
}

export function getAuthCookieKeys(scope: AuthCookieScope) {
  return scope === "ADMIN" ? ADMIN_COOKIE_KEYS : PORTAL_COOKIE_KEYS;
}

export function getCookieKeysForLocation() {
  if (typeof window === "undefined") return PORTAL_COOKIE_KEYS;
  return getAuthCookieKeys(
    resolveCookieScope(window.location.hostname, window.location.pathname),
  );
}
