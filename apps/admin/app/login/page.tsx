"use client";

import { api, setTokens } from "@/lib/api";
import { Button } from "@/components/ui";
import { TextField } from "@/components/fields";
import { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("operator@smartparking.demo");
  const [password, setPassword] = useState("ParkFlow!2026");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c4a574] to-transparent" />
      <div className="w-full max-w-md">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#8fbfb6]">Authorized operators</p>
        <h1 className="font-display mt-3 text-5xl text-[#ece8df]">ParkFlow</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Command access for Istanbul demonstration sites.</p>
        <form
          className="mt-10 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError(null);
            try {
              const r = await api.login(email, password);
              if (!["OPERATOR", "ADMIN", "SUPPORT"].includes(r.user.role)) {
                setError("This portal is for operators, admins, and support.");
                return;
              }
              setTokens(r.accessToken, r.refreshToken);
              window.location.assign("/");
            } catch (err) {
              setError(err instanceof Error ? err.message : "Login failed");
            } finally {
              setLoading(false);
            }
          }}
        >
          <TextField label="Email" tone="dark" type="email" autoComplete="username" value={email} onChange={setEmail} />
          <TextField label="Password" tone="dark" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
          {error && <p className="text-sm text-[#d9897a]">{error}</p>}
          <Button type="submit" className="mt-2 w-full py-3" disabled={loading}>
            {loading ? "Signing in…" : "Enter command"}
          </Button>
        </form>
        <p className="mt-6 text-xs text-[var(--muted)]">operator@smartparking.demo · ParkFlow!2026</p>
        <ol className="mt-8 list-decimal space-y-2 pl-5 text-sm text-[var(--muted)]">
          <li>Sign in on this page to open the dark Command dashboard.</li>
          <li>Left menu: Command, Live floor, Reservations, Hardware, Demo desk.</li>
          <li>In another tab, use the driver app (port 43123) as driver@smartparking.demo to create a booking, then return here.</li>
        </ol>
      </div>
    </main>
  );
}
