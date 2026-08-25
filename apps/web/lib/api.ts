"use client";

import { createApiClient } from "@parkflow/api-client";

const TOKEN_KEY = "parkflow_access";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export const api = createApiClient(process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:43120", {
  getAccessToken: () => getToken(),
});

export const parkingKeys = {
  all: ["parking"] as const,
  list: (q: string) => ["parking", "list", q] as const,
  detail: (id: string) => ["parking", id] as const,
  recs: (lat: number, lng: number) => ["ai", "recs", lat, lng] as const,
};

export const bookingKeys = {
  all: ["bookings"] as const,
  detail: (id: string) => ["bookings", id] as const,
};
