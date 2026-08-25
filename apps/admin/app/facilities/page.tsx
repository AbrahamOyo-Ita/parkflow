"use client";

import { Shell } from "@/components/shell";
import { Button, Card } from "@/components/ui";
import { TextField } from "@/components/fields";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function FacilitiesPage() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["admin", "facilities"],
    queryFn: () =>
      api.adminFacilities() as Promise<
        { id: string; name: string; code: string; status: string; capacity: number; baseHourlyRate: number; district: string }[]
      >,
  });
  const [rate, setRate] = useState<Record<string, string>>({});
  const save = useMutation({
    mutationFn: (id: string) => {
      const value = Number(rate[id]);
      if (Number.isNaN(value)) throw new Error("Enter a valid rate");
      return api.updateFacility(id, { baseHourlyRate: value });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "facilities"] }),
  });
  if (list.error) {
    return (
      <Shell>
        <Card>Facility management requires an admin account. Sign in as admin@smartparking.demo to edit rates.</Card>
      </Shell>
    );
  }
  return (
    <Shell>
      <h1 className="font-display text-3xl text-[#ece8df]">Facilities</h1>
      <div className="mt-4 grid gap-3">
        {list.data?.map((f) => {
          const current = rate[f.id] ?? String(Number(f.baseHourlyRate));
          return (
            <Card key={f.id} className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-semibold">{f.name}</p>
                <p className="text-sm text-[var(--muted)]">
                  {f.code} · {f.district} · {f.capacity} spaces · {f.status}
                </p>
              </div>
              <div className="flex items-end gap-2">
                <TextField
                  className="w-28"
                  label="₺ / hr"
                  tone="dark"
                  type="number"
                  min={0}
                  step="0.5"
                  value={current}
                  onChange={(v) => setRate((r) => ({ ...r, [f.id]: v }))}
                  aria-label={`Rate for ${f.name}`}
                />
                <Button onClick={() => save.mutate(f.id)}>Save rate</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </Shell>
  );
}
