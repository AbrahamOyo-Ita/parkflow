"use client";

import { createApiClient } from "@parkflow/api-client";
import { demoFetch } from "@parkflow/demo-api";

/** Frontend-only builds answer the API in the browser, so Vercel runs no server code. */
const frontendOnly = process.env.NEXT_PUBLIC_FRONTEND_ONLY !== "false";

const ACCESS_KEY = "parkflow_admin_access";
const REFRESH_KEY = "parkflow_admin_refresh";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

/** @deprecated use setTokens */
export function setToken(token: string) {
  localStorage.setItem(ACCESS_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export const api = createApiClient("", {
  getAccessToken: () => getToken(),
  getRefreshToken: () => getRefreshToken(),
  setTokens,
  clearTokens: clearToken,
  onUnauthorized: () => {
    if (typeof window === "undefined") return;
    if (!window.location.pathname.startsWith("/login")) {
      window.location.assign("/login");
    }
  },
}, undefined, frontendOnly ? demoFetch : undefined);
