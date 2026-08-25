"use client";

import { Shell } from "@/components/shell";
import { Button, Card } from "@/components/ui";
import { SelectField } from "@/components/fields";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export default function DevicesPage() {
  const qc = useQueryClient();
  const dash = useQuery({
    queryKey: ["operator", "dashboard"],
    queryFn: () => api.operatorDashboard() as Promise<{ facilities: { id: string; name: string }[] }>,
  });
  const [facilityId, setFacilityId] = useState("");
  const facilities = dash.data?.facilities ?? [];
  useEffect(() => {
    if (!facilityId && facilities[0]?.id) setFacilityId(facilities[0].id);
  }, [facilities, facilityId]);
  const selected = facilityId || facilities[0]?.id;
  const devices = useQuery({
    queryKey: ["devices", selected],
    enabled: !!selected,
    queryFn: () =>
      api.devices(selected) as Promise<
        { id: string; externalId: string; type: string; status: string; manufacturer: string; model: string; displayMessage?: string; metadata: { state?: string } }[]
      >,
  });
  const events = useQuery({
    queryKey: ["hw-events", selected],
    enabled: !!selected,
    queryFn: () =>
      api.hardwareEvents(selected) as Promise<{ id: string; eventType: string; payloadSummary: string; createdAt: string; status: string }[]>,
  });
  const sim = useMutation({
    mutationFn: (command: string) => api.simulateHardware({ command, facilityId: selected }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["devices"] });
      qc.invalidateQueries({ queryKey: ["hw-events"] });
      qc.invalidateQueries({ queryKey: ["occupancy"] });
    },
  });
  const led = devices.data?.find((d) => d.type === "LED_GUIDANCE");
  return (
    <Shell>
      <h1 className="font-display text-4xl">Hardware simulator</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Events use the same pipeline as a future supplier webhook.</p>
      <SelectField
        className="mt-4 max-w-sm"
        label="Site"
        tone="dark"
        value={selected ?? ""}
        onChange={setFacilityId}
        options={facilities.map((f) => ({ value: f.id, label: f.name }))}
        placeholder="Choose site"
      />
      {led?.displayMessage && <pre className="mt-4 rounded-xl bg-black p-4 font-mono text-[#9cff57]">{led.displayMessage}</pre>}
      <div className="mt-4 flex flex-wrap gap-2">
        {["barrier_open", "barrier_close", "led_update"].map((c) => (
          <Button key={c} onClick={() => sim.mutate(c)}>
            {c.replace("_", " ")}
          </Button>
        ))}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {devices.data?.map((d) => (
          <Card key={d.id}>
            <p className="font-semibold">{d.externalId}</p>
            <p className="text-sm">
              {d.type} · {d.manufacturer} {d.model}
            </p>
            <p className="text-sm">
              Status {d.status}
              {d.metadata?.state ? ` · barrier ${d.metadata.state}` : ""}
            </p>
          </Card>
        ))}
      </div>
      <h2 className="mt-8 text-xl font-semibold">Event log</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {events.data?.map((e) => (
          <li key={e.id} className="rounded-lg border border-[var(--border)] bg-[#101418] px-3 py-2">
            {e.eventType} · {e.payloadSummary} · {e.status}
          </li>
        ))}
      </ul>
    </Shell>
  );
}
