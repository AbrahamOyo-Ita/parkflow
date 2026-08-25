"use client";

import { Shell } from "@/components/shell";
import { Button, Card } from "@/components/ui";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function FacilitiesPage() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["admin", "facilities"],
    queryFn: () => api.adminFacilities() as Promise<{ id: string; name: string; code: string; status: string; capacity: number; baseHourlyRate: number; district: string }[]>,
  });
  const [rate, setRate] = useState<Record<string, number>>({});
  const save = useMutation({
    mutationFn: (id: string) => api.updateFacility(id, { baseHourlyRate: rate[id] }),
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
      <h1 className="text-3xl font-semibold">Facilities</h1>
      <div className="mt-4 grid gap-3">
        {list.data?.map((f) => (
          <Card key={f.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{f.name}</p>
              <p className="text-sm text-[var(--muted)]">
                {f.code} · {f.district} · {f.capacity} spaces · {f.status}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                className="w-24 rounded-lg border px-2 py-1"
                defaultValue={Number(f.baseHourlyRate)}
                onChange={(e) => setRate((r) => ({ ...r, [f.id]: Number(e.target.value) }))}
                aria-label={`Rate for ${f.name}`}
              />
              <Button onClick={() => save.mutate(f.id)}>Save rate</Button>
            </div>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
