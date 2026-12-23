import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import Cookies from "js-cookie";
import { User } from "../interfaces";
import {
  ADMIN_COOKIE_KEYS,
  PORTAL_COOKIE_KEYS,
  getCookieKeysForLocation,
} from "../constants/cookies.constants";

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  activeCentreId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  initialized: boolean;

  setAuth: (user: User, token: string, refreshToken?: string) => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setActiveCentreId: (centreId: string | null) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  setInitialized: (initialized: boolean) => void;

  hasRole: (roleCode: string) => boolean;
  hasPermission: (permissionCode: string) => boolean;
  hasAnyPermission: (permissionCodes: string[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      activeCentreId: null,
      isLoading: false,
      isAuthenticated: false,
      initialized: false,

      setAuth: (user: User, token: string, refreshToken?: string) => {
        if (typeof window !== "undefined") {
          const isAdminContext =
            window.location.hostname.toLowerCase().startsWith("admin.") ||
            window.location.pathname.startsWith("/admin") ||
            window.location.pathname.startsWith("/terminal") ||
            window.location.pathname.startsWith("/admin-login") ||
            ((user?.isStaff || user?.roles?.includes("SUPER_ADMIN")) &&
              !window.location.hostname.toLowerCase().startsWith("portal.") &&
              !window.location.pathname.startsWith("/portal") &&
              !window.location.pathname.startsWith("/auth/portal-login"));
          const keys = isAdminContext ? ADMIN_COOKIE_KEYS : PORTAL_COOKIE_KEYS;

          const cookieOptions = {
  expires: 7,
  sameSite: "lax" as const,
  path: "/",
};
          
          Cookies.set(keys.AUTH_TOKEN, token, cookieOptions);
          if (refreshToken) {
            Cookies.set(keys.REFRESH_TOKEN, refreshToken, {
              ...cookieOptions,
              expires: 30,
            });
          }
          Cookies.set(keys.USER, JSON.stringify(user), cookieOptions);
        }

        const userAssigned =
          (typeof user?.assignedCentreId === "object"
            ? user?.assignedCentreId?._id || (user?.assignedCentreId as any)?.id
            : user?.assignedCentreId) ||
          user?.scopeAssignments?.find((s) => s.scopeType === "CENTRE")
            ?.targetId ||
          null;

        set({
          user,
          token,
          refreshToken: refreshToken || null,
          activeCentreId: userAssigned,
          isAuthenticated: true,
          isLoading: false,
          initialized: true,
        });
      },

      setUser: (user: User | null) => {
        if (typeof window !== "undefined") {
          const keys = getCookieKeysForLocation();
          if (user) {
            Cookies.set(keys.USER, JSON.stringify(user), {
              expires: 7,
              sameSite: "lax",
            });
          } else {
            Cookies.remove(keys.USER);
          }
        }

        const currentActive = get().activeCentreId;
        const userAssigned =
          (typeof user?.assignedCentreId === "object"
            ? user?.assignedCentreId?._id || (user?.assignedCentreId as any)?.id
            : user?.assignedCentreId) ||
          user?.scopeAssignments?.find((s) => s.scopeType === "CENTRE")
            ?.targetId ||
          null;

        set({
          user,
          activeCentreId: currentActive || userAssigned,
          isAuthenticated: !!user,
        });
      },

      setActiveCentreId: (activeCentreId: string | null) => {
        set({ activeCentreId });
      },

      setToken: (token: string | null) => {
        if (typeof window !== "undefined") {
          const keys = getCookieKeysForLocation();
          if (token) {
            Cookies.set(keys.AUTH_TOKEN, token, {
              expires: 7,
              sameSite: "lax",
            });
          } else {
            Cookies.remove(keys.AUTH_TOKEN);
          }
        }
        set({ token, isAuthenticated: !!token });
      },

      clearAuth: () => {
        if (typeof window !== "undefined") {
          const keys = getCookieKeysForLocation();

          Cookies.remove(keys.AUTH_TOKEN, { path: "/" });
Cookies.remove(keys.REFRESH_TOKEN, { path: "/" });
Cookies.remove(keys.USER, { path: "/" });
        }

        set({
          user: null,
          token: null,
          refreshToken: null,
          activeCentreId: null,
          isAuthenticated: false,
          isLoading: false,
          initialized: true,
        });
      },

      setLoading: (isLoading: boolean) => set({ isLoading }),
      setInitialized: (initialized: boolean) => set({ initialized }),

      hasRole: (roleCode: string): boolean => {
        const { user } = get();
        if (!user) return false;
        return (
          user.roles?.includes(roleCode) || user.roles?.includes("SUPER_ADMIN")
        );
      },

      hasPermission: (permissionCode: string): boolean => {
        const { user } = get();
        if (!user) return false;
        if (user.roles?.includes("SUPER_ADMIN")) return true;
        return user.permissions?.includes(permissionCode) || false;
      },

      hasAnyPermission: (permissionCodes: string[]): boolean => {
        const { user } = get();
        if (!user) return false;
        if (user.roles?.includes("SUPER_ADMIN")) return true;
        return permissionCodes.some((p) => user.permissions?.includes(p));
      },
    }),
    {
      name: "aef-auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        activeCentreId: state.activeCentreId,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
