"use client";

import { useForm } from "react-hook-form";
import { api, setToken } from "@/lib/api";
import { Button, Card } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Login() {
  const { register, handleSubmit } = useForm({ defaultValues: { email: "operator@smartparking.demo", password: "ParkFlow!2026" } });
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <h1 className="text-3xl font-semibold text-primary">ParkFlow Operations</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Operator, admin, and support access for the Istanbul POC.</p>
      <Card className="mt-6">
        <form
          className="space-y-3"
          onSubmit={handleSubmit(async (v) => {
            try {
              const r = await api.login(v.email, v.password);
              if (!["OPERATOR", "ADMIN", "SUPPORT"].includes(r.user.role)) {
                setError("This portal is for operators, admins, and support.");
                return;
              }
              setToken(r.accessToken);
              router.push("/");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Login failed");
            }
          })}
        >
          <input className="w-full rounded-lg border border-[var(--border)] px-3 py-2" {...register("email")} aria-label="Email" />
          <input type="password" className="w-full rounded-lg border border-[var(--border)] px-3 py-2" {...register("password")} aria-label="Password" />
          {error && <p className="text-sm text-[#b42318]">{error}</p>}
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>
        <p className="mt-3 text-xs text-[var(--muted)]">operator@smartparking.demo / ParkFlow!2026</p>
      </Card>
    </main>
  );
}
