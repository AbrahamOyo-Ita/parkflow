"use client";

import { useForm } from "react-hook-form";
import { api, setToken } from "@/lib/api";
import { Button, Card, Input } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const { register, handleSubmit } = useForm({ defaultValues: { email: "driver@smartparking.demo", password: "ParkFlow!2026" } });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Istanbul demonstration</p>
      <h1 className="mt-2 text-4xl font-semibold text-primary">ParkFlow</h1>
      <p className="mt-2 text-[var(--muted)]">Find, reserve, and enter connected parking before you hit Taksim traffic.</p>
      <Card className="mt-8">
        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            setLoading(true);
            setError(null);
            try {
              const result = await api.login(values.email, values.password);
              setToken(result.accessToken);
              router.push("/explore");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Sign in failed");
            } finally {
              setLoading(false);
            }
          })}
        >
          <label className="block text-sm font-medium">
            Email
            <Input type="email" className="mt-1" {...register("email", { required: true })} />
          </label>
          <label className="block text-sm font-medium">
            Password
            <Input type="password" className="mt-1" {...register("password", { required: true })} />
          </label>
          {error && <p className="text-sm text-[#b42318]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-[var(--muted)]">
          No account? <Link href="/register" className="font-semibold text-primary">Create one</Link>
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
