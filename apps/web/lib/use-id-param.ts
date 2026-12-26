"use client";

import { useSearchParams } from "next/navigation";

/**
 * Detail pages take their id from `?id=` instead of a `[id]` path segment, so the app can be a
 * static export (no server rendering per request). Callers must sit inside a <Suspense> boundary.
 */
export function useIdParam(): { id: string } {
  return { id: useSearchParams().get("id") ?? "" };
}
