"use client";

import { AppShell } from "@/components/app-shell";
import { Button, Card } from "@/components/ui";
import { DateTimeField, SelectField, SegmentedField } from "@/components/fields";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useIdParam } from "@/lib/use-id-param";
import { Suspense, useMemo, useState } from "react";

function BookPage() {
  const params = useIdParam();
  const facility = useQuery({ queryKey: ["parking", params.id], queryFn: () => api.facility(params.id) as Promise<{ name: string; id: string }> });
  const me = useQuery({ queryKey: ["me"], queryFn: () => api.me() as Promise<{ vehicles: { id: string; nickname: string; licensePlate: string; isDefault: boolean }[] }> });
  const [duration, setDuration] = useState("120");
  const [start, setStart] = useState(() => {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(d.getHours() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:00`;
  });
  const [vehicleId, setVehicleId] = useState("");
  const [card, setCard] = useState("visa_4242");
  const [error, setError] = useState<string | null>(null);

  const startIso = useMemo(() => new Date(start).toISOString(), [start]);
  const durationMinutes = Number(duration);
  const quote = useQuery({
    queryKey: ["quote", params.id, durationMinutes, startIso],
    queryFn: () =>
      api.quote(params.id, durationMinutes, startIso) as Promise<{
        baseAmount: number;
        dynamicAdjustment: number;
        serviceFee: number;
        totalAmount: number;
        demandMultiplier: number;
        label: string;
      }>,
    enabled: !!params.id && !Number.isNaN(new Date(start).getTime()),
  });

  const vehicles = me.data?.vehicles ?? [];
  const selected = vehicleId || vehicles.find((v) => v.isDefault)?.id || vehicles[0]?.id || "";

  const confirm = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("Add a vehicle in Profile first.");
      const held = (await api.hold({
        facilityId: params.id,
        vehicleId: selected,
        startTime: startIso,
        durationMinutes,
      })) as { hold: { id: string } };
      return api.confirmBooking({ holdId: held.hold.id, paymentMethodToken: card }) as Promise<{ id: string }>;
    },
    onSuccess: (booking) => {
      window.location.assign(`/bookings/view?id=${encodeURIComponent(booking.id)}`);
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <AppShell>
      <h1 className="text-3xl font-semibold">Reserve {facility.data?.name ?? "parking"}</h1>
      <p className="text-sm text-[var(--muted)]">Choose arrival, duration, vehicle, then confirm mock payment.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <DateTimeField label="Arrival" tone="light" value={start} onChange={setStart} />
          <div className="mt-4">
            <SegmentedField
              label="Duration"
              tone="light"
              value={duration}
              onChange={setDuration}
              options={[
                { value: "60", label: "1 hr" },
                { value: "120", label: "2 hr" },
                { value: "180", label: "3 hr" },
                { value: "240", label: "4 hr" },
              ]}
            />
          </div>
          <div className="mt-4">
            <SelectField
              label="Vehicle"
              tone="light"
              value={selected}
              onChange={setVehicleId}
              options={vehicles.map((v) => ({ value: v.id, label: `${v.nickname} · ${v.licensePlate}` }))}
              placeholder="Select vehicle"
            />
          </div>
          <div className="mt-4">
            <SegmentedField
              label="Payment method (mock)"
              tone="light"
              value={card}
              onChange={setCard}
              options={[
                { value: "visa_4242", label: "Visa 4242" },
                { value: "mastercard_4444", label: "MC 4444" },
              ]}
            />
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold">{quote.data?.label ?? "Smart Price"}</h2>
          {quote.data ? (
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex justify-between">
                <span>Base parking</span>
                <span>{formatMoney(quote.data.baseAmount)}</span>
              </li>
              <li className="flex justify-between">
                <span>High-demand adjustment ×{quote.data.demandMultiplier}</span>
                <span>{formatMoney(quote.data.dynamicAdjustment)}</span>
              </li>
              <li className="flex justify-between">
                <span>Service fee</span>
                <span>{formatMoney(quote.data.serviceFee)}</span>
              </li>
              <li className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-semibold">
                <span>Total</span>
                <span>{formatMoney(quote.data.totalAmount)}</span>
              </li>
            </ul>
          ) : (
            <p className="text-sm text-[var(--muted)]">Calculating price…</p>
          )}
          {error && <p className="mt-3 text-sm text-[#b42318]">{error}</p>}
          <Button className="mt-6 w-full" disabled={confirm.isPending || me.isLoading || quote.isLoading || !selected} onClick={() => confirm.mutate()}>
            {confirm.isPending ? "Holding space…" : me.isLoading ? "Loading vehicle…" : "Confirm reservation"}
          </Button>
          <p className="mt-2 text-xs text-[var(--muted)]">A 5-minute hold protects this space until payment completes.</p>
        </Card>
      </div>
    </AppShell>
  );
}

export default function BookPageRoute() {
  return (
    <Suspense fallback={null}>
      <BookPage />
    </Suspense>
  );
}
