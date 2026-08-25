"use client";

import { api, setTokens } from "@/lib/api";
import { Button, Card } from "@/components/ui";
import { TextField } from "@/components/fields";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("driver@smartparking.demo");
  const [password, setPassword] = useState("ParkFlow!2026");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Istanbul demonstration</p>
      <h1 className="mt-2 text-4xl font-semibold text-primary">ParkFlow</h1>
      <p className="mt-2 text-[var(--muted)]">Find, reserve, and enter connected parking before you hit Taksim traffic.</p>
      <Card className="mt-8">
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError(null);
            try {
              const result = await api.login(email, password);
              setTokens(result.accessToken, result.refreshToken);
              window.location.assign("/explore");
            } catch (err) {
              setError(err instanceof Error ? err.message : "Sign in failed");
            } finally {
              setLoading(false);
            }
          }}
        >
          <TextField label="Email" tone="light" type="email" autoComplete="username" value={email} onChange={setEmail} />
          <TextField label="Password" tone="light" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
          {error && <p className="text-sm text-[#b42318]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-[var(--muted)]">
          No account?{" "}
          <Link href="/register" className="font-semibold text-primary">
            Create one
          </Link>
        </p>
        <p className="mt-3 text-xs text-[var(--muted)]">Demo driver: driver@smartparking.demo / ParkFlow!2026</p>
        <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
          After sign-in: search Taksim → open Taksim Smart Park → Reserve parking → confirm payment → Simulate arrival. Need the full walkthrough?{" "}
          <Link href="/" className="font-semibold text-primary">
            How to use ParkFlow
          </Link>
          {" · "}
          <Link href="/m" className="font-semibold text-primary">
            Phone preview
          </Link>
        </p>
      </Card>
    </main>
  );
}
