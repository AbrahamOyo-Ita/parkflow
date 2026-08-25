"use client";

import { AppShell } from "@/components/app-shell";
import { Button, Card } from "@/components/ui";
import { TextField } from "@/components/fields";
import { api, clearToken } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProfilePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () =>
      api.me() as Promise<{
        firstName: string;
        lastName: string;
        email: string;
        preferredLanguage: string;
        vehicles: { id: string; nickname: string; licensePlate: string; make: string; model: string; isEv: boolean }[];
        notifications: { id: string; title: string; body: string }[];
      }>,
  });
  const [plate, setPlate] = useState("34 XYZ 98");
  const add = useMutation({
    mutationFn: () =>
      api.createVehicle({
        licensePlate: plate,
        nickname: "New car",
        make: "Volkswagen",
        model: "Golf",
        color: "Grey",
        isEv: false,
        isDefault: false,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });

  const u = me.data;
  return (
    <AppShell>
      <h1 className="text-3xl font-semibold">Profile</h1>
      {u && (
        <Card className="mt-4">
          <p className="text-lg font-semibold">
            {u.firstName} {u.lastName}
          </p>
          <p className="text-sm text-[var(--muted)]">{u.email}</p>
          <p className="mt-2 text-sm">Language: {u.preferredLanguage === "tr" ? "Türkçe" : "English"}</p>
        </Card>
      )}
      <Card className="mt-4">
        <h2 className="font-semibold">Vehicles</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {u?.vehicles.map((v) => (
            <li key={v.id}>
              {v.nickname} · {v.licensePlate} · {v.make} {v.model}
              {v.isEv ? " · EV" : ""}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-end gap-2">
          <TextField className="flex-1" tone="light" label="License plate" aria-label="License plate" value={plate} onChange={setPlate} />
          <Button onClick={() => add.mutate()} disabled={add.isPending}>
            Add
          </Button>
        </div>
      </Card>
      <Card className="mt-4">
        <h2 className="font-semibold">Notifications</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {u?.notifications.map((n) => (
            <li key={n.id}>
              <strong>{n.title}</strong> — {n.body}
            </li>
          ))}
        </ul>
      </Card>
      <Card className="mt-4">
        <p className="text-sm">Payment methods are mock placeholders (Visa 4242 / Mastercard 4444). Raw card data is never stored.</p>
        <p className="mt-2 text-sm">
          <a className="underline" href="/terms">
            Terms
          </a>{" "}
          ·{" "}
          <a className="underline" href="/privacy">
            Privacy
          </a>
        </p>
        <Button
          className="mt-4"
          variant="outline"
          onClick={async () => {
            await api.logout().catch(() => undefined);
            clearToken();
            router.replace("/login");
          }}
        >
          Log out
        </Button>
      </Card>
    </AppShell>
  );
}
