"use client";

import { api, setTokens } from "@/lib/api";
import { Button, Card } from "@/components/ui";
import { TextField } from "@/components/fields";
import { useState } from "react";

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <h1 className="text-3xl font-semibold text-primary">Create a ParkFlow account</h1>
      <Card className="mt-6">
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError(null);
            try {
              const result = (await api.register({ firstName, lastName, email, password })) as {
                accessToken: string;
                refreshToken: string;
              };
              setTokens(result.accessToken, result.refreshToken);
              window.location.assign("/explore");
            } catch (err) {
              setError(err instanceof Error ? err.message : "Registration failed");
            } finally {
              setLoading(false);
            }
          }}
        >
          <TextField label="First name" tone="light" value={firstName} onChange={setFirstName} autoComplete="given-name" />
          <TextField label="Last name" tone="light" value={lastName} onChange={setLastName} autoComplete="family-name" />
          <TextField label="Email" tone="light" type="email" value={email} onChange={setEmail} autoComplete="email" />
          <TextField
            label="Password"
            tone="light"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder="10+ chars, mixed"
          />
          {error && <p className="text-sm text-[#b42318]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating…" : "Register"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
