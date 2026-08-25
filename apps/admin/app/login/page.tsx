"use client";

import { useForm } from "react-hook-form";
import { api, setToken } from "@/lib/api";
import { Button } from "@/components/ui";
import { useState } from "react";

export default function Login() {
  const { register, handleSubmit } = useForm({ defaultValues: { email: "operator@smartparking.demo", password: "ParkFlow!2026" } });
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
          onSubmit={handleSubmit(async (v) => {
            setLoading(true);
            setError(null);
            try {
              const r = await api.login(v.email, v.password);
              if (!["OPERATOR", "ADMIN", "SUPPORT"].includes(r.user.role)) {
                setError("This portal is for operators, admins, and support.");
                return;
              }
              setToken(r.accessToken);
              window.location.assign("/");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Login failed");
            } finally {
              setLoading(false);
            }
          })}
        >
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Email
            <input className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[#101418] px-4 py-3 text-sm text-[#ece8df]" {...register("email")} />
          </label>
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Password
            <input type="password" className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[#101418] px-4 py-3 text-sm text-[#ece8df]" {...register("password")} />
          </label>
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
