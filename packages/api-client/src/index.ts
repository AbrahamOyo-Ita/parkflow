export type TokenStore = {
  getAccessToken: () => string | null | Promise<string | null>;
  getRefreshToken?: () => string | null | Promise<string | null>;
  setTokens?: (access: string, refresh: string) => void | Promise<void>;
  clearTokens?: () => void | Promise<void>;
  onUnauthorized?: () => void;
};

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export function createApiClient(
  baseUrl: string,
  store: TokenStore,
  extraHeaders?: () => Record<string, string>,
  /** Swap in another transport, e.g. the in-browser demo API. Defaults to the global fetch. */
  fetchImpl: FetchLike = (input, init) => fetch(input, init),
) {
  let refreshPromise: Promise<boolean> | null = null;

  async function tryRefresh(): Promise<boolean> {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      try {
        const refreshToken = (await store.getRefreshToken?.()) ?? null;
        const res = await fetchImpl(`${baseUrl}/api/v1/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(refreshToken ? { refreshToken } : {}),
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { accessToken: string; refreshToken: string };
        await store.setTokens?.(data.accessToken, data.refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
    const token = await store.getAccessToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(extraHeaders?.() ?? {}),
      ...(init.headers as Record<string, string> | undefined),
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetchImpl(`${baseUrl}${path}`, { ...init, headers, credentials: "include" });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !retried && !path.includes("/auth/login") && !path.includes("/auth/refresh")) {
      const ok = await tryRefresh();
      if (ok) return request<T>(path, init, true);
      await store.clearTokens?.();
      store.onUnauthorized?.();
    }
    if (!res.ok) {
      const message = data?.error?.message ?? `Request failed (${res.status})`;
      const err = new Error(message) as Error & { code?: string; status?: number };
      err.code = data?.error?.code;
      err.status = res.status;
      throw err;
    }
    return data as T;
  }

  return {
    request,
    login: (email: string, password: string) =>
      request<{ accessToken: string; refreshToken: string; user: { id: string; role: string; email: string; firstName: string; lastName: string } }>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (body: object) =>
      request<{ accessToken: string; refreshToken: string }>("/api/v1/auth/register", { method: "POST", body: JSON.stringify(body) }),
    refresh: () => request<{ accessToken: string; refreshToken: string }>("/api/v1/auth/refresh", { method: "POST", body: "{}" }),
    me: () => request("/api/v1/auth/me"),
    logout: () => request("/api/v1/auth/logout", { method: "POST" }),
    facilities: (query = "") => request(`/api/v1/parking/facilities${query}`),
    nearby: (lat: number, lng: number, extra = "") =>
      request(`/api/v1/parking/nearby?latitude=${lat}&longitude=${lng}${extra}`),
    facility: (id: string) => request(`/api/v1/parking/facilities/${id}`),
    availability: (id: string) => request(`/api/v1/parking/facilities/${id}/availability`),
    quote: (facilityId: string, durationMinutes: number, startTime: string) =>
      request(`/api/v1/pricing/quote?facilityId=${facilityId}&durationMinutes=${durationMinutes}&startTime=${encodeURIComponent(startTime)}`),
    recommendations: (lat: number, lng: number) =>
      request(`/api/v1/ai/recommendations?latitude=${lat}&longitude=${lng}`),
    forecast: (id: string) => request(`/api/v1/ai/facilities/${id}/forecast`),
    hold: (body: object) => request("/api/v1/bookings/hold", { method: "POST", body: JSON.stringify(body) }),
    confirmBooking: (body: object) => request("/api/v1/bookings", { method: "POST", body: JSON.stringify(body) }),
    bookings: () => request("/api/v1/bookings"),
    booking: (id: string) => request(`/api/v1/bookings/${id}`),
    cancelBooking: (id: string) => request(`/api/v1/bookings/${id}/cancel`, { method: "POST" }),
    checkIn: (id: string) => request(`/api/v1/bookings/${id}/check-in`, { method: "POST" }),
    checkOut: (id: string) => request(`/api/v1/bookings/${id}/check-out`, { method: "POST" }),
    vehicles: () => request("/api/v1/vehicles"),
    createVehicle: (body: object) => request("/api/v1/vehicles", { method: "POST", body: JSON.stringify(body) }),
    operatorDashboard: (facilityId?: string) =>
      request(`/api/v1/operator/dashboard${facilityId ? `?facilityId=${facilityId}` : ""}`),
    occupancy: (id: string) => request(`/api/v1/operator/facilities/${id}/occupancy`),
    operatorBookings: (query = "") => request(`/api/v1/operator/bookings${query}`),
    devices: (facilityId?: string) =>
      request(`/api/v1/hardware/devices${facilityId ? `?facilityId=${facilityId}` : ""}`),
    hardwareEvents: (facilityId?: string) =>
      request(`/api/v1/hardware/events${facilityId ? `?facilityId=${facilityId}` : ""}`),
    simulateHardware: (body: object) => request("/api/v1/hardware/simulate", { method: "POST", body: JSON.stringify(body) }),
    insights: () => request("/api/v1/ai/operator/insights"),
    analytics: (facilityId?: string) =>
      request(`/api/v1/analytics${facilityId ? `?facilityId=${facilityId}` : ""}`),
    adminOverview: () => request("/api/v1/admin/overview"),
    adminUsers: () => request("/api/v1/admin/users"),
    adminFacilities: () => request("/api/v1/admin/facilities"),
    updateFacility: (id: string, body: object) =>
      request(`/api/v1/admin/facilities/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    audit: () => request("/api/v1/admin/audit"),
    supportSearch: (q: string) => request(`/api/v1/support/search?q=${encodeURIComponent(q)}`),
    demoReset: () => request("/api/v1/demo/reset", { method: "POST" }),
    demoOccupancy: (body: object) => request("/api/v1/demo/occupancy", { method: "POST", body: JSON.stringify(body) }),
    demoHighDemand: (body: object) => request("/api/v1/demo/high-demand", { method: "POST", body: JSON.stringify(body) }),
  };
}

export type ParkflowClient = ReturnType<typeof createApiClient>;
