import axios from "axios";
import Cookies from "js-cookie";
import { getCookieKeysForLocation } from "@/constants/cookies.constants";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function getLoginRedirectPath(): string {
  if (typeof window === "undefined") return "/auth/login";
  const host = window.location.hostname.toLowerCase();
  if (
    host.startsWith("admin.") ||
    host.startsWith("portal.") ||
    host.startsWith("certificates.")
  ) {
    return "/login";
  }
  const path = window.location.pathname;
  if (path.startsWith("/admin") || path.startsWith("/terminal")) {
    return "/admin-login";
  }
  if (path.startsWith("/portal")) {
    return "/auth/portal-login";
  }
  return "/auth/login";
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach Bearer token from cookie
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const keys = getCookieKeysForLocation();
      const token = Cookies.get(keys.AUTH_TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: handle 401 unauth & automatic refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      typeof window !== "undefined"
    ) {
      const currentPath = window.location.pathname;
      const isAuthPage =
        currentPath.includes("/auth/") ||
        currentPath.includes("/login") ||
        currentPath.includes("/register") ||
        currentPath.includes("/verify/");

      if (
        isAuthPage ||
        originalRequest.url?.includes("/auth/refresh") ||
        originalRequest.url?.includes("/auth/login")
      ) {
        return Promise.reject(error);
      }

      const keys = getCookieKeysForLocation();
      const refreshToken = Cookies.get(keys.REFRESH_TOKEN);
      if (!refreshToken) {
        Cookies.remove(keys.AUTH_TOKEN);
        Cookies.remove(keys.REFRESH_TOKEN);
        Cookies.remove(keys.USER);
        window.location.href = getLoginRedirectPath();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });
        const {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
          user: updatedUser,
        } = response.data.data;

        Cookies.set(keys.AUTH_TOKEN, newAccessToken, { expires: 7, sameSite: "lax" });
        if (newRefreshToken) {
          Cookies.set(keys.REFRESH_TOKEN, newRefreshToken, { expires: 30, sameSite: "lax" });
        }
        if (updatedUser) {
          Cookies.set(keys.USER, JSON.stringify(updatedUser), { expires: 7, sameSite: "lax" });
        }

        api.defaults.headers.common["Authorization"] =
          `Bearer ${newAccessToken}`;
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        Cookies.remove(keys.AUTH_TOKEN);
        Cookies.remove(keys.REFRESH_TOKEN);
        Cookies.remove(keys.USER);
        window.location.href = getLoginRedirectPath();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
