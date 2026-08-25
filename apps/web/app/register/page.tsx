"use client";

import { useForm } from "react-hook-form";
import { api, setToken } from "@/lib/api";
import { Button, Card, Input } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const { register, handleSubmit } = useForm({
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <h1 className="text-3xl font-semibold text-primary">Create a ParkFlow account</h1>
      <Card className="mt-6">
        <form
          className="space-y-3"
          onSubmit={handleSubmit(async (values) => {
            setLoading(true);
            setError(null);
            try {
              const result = (await api.register(values)) as { accessToken: string };
              setToken(result.accessToken);
              router.push("/explore");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Registration failed");
            } finally {
              setLoading(false);
            }
          })}
        >
          <Input placeholder="First name" {...register("firstName", { required: true })} />
          <Input placeholder="Last name" {...register("lastName", { required: true })} />
          <Input type="email" placeholder="Email" {...register("email", { required: true })} />
          <Input type="password" placeholder="Password (10+ chars, mixed)" {...register("password", { required: true })} />
          {error && <p className="text-sm text-[#b42318]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating…" : "Register"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
