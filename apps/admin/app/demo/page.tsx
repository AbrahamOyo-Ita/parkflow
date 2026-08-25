"use client";

import { Shell } from "@/components/shell";
import { Button, Card } from "@/components/ui";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function DemoPage() {
  const qc = useQueryClient();
  const dash = useQuery({ queryKey: ["operator", "dashboard"], queryFn: () => api.operatorDashboard() as Promise<{ facilities: { id: string; name: string; code?: string }[] }> });
  const taksim = dash.data?.facilities.find((f) => f.name.includes("Taksim")) ?? dash.data?.facilities[0];
  const run = (fn: () => Promise<unknown>) =>
    fn().then(() => {
      qc.invalidateQueries();
    });
  const reset = useMutation({ mutationFn: () => api.demoReset() });
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Investor demo controls</h1>
      <p className="text-sm text-[var(--muted)]">Visible only while DEMO_MODE=true. Restores deterministic Istanbul seed data.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={() => reset.mutate()} disabled={reset.isPending}>
          {reset.isPending ? "Resetting…" : "Reset demo data"}
        </Button>
        {taksim && (
          <>
            <Button variant="outline" onClick={() => run(() => api.demoOccupancy({ facilityId: taksim.id, delta: 1 }))}>
              Occupy +1
            </Button>
            <Button variant="outline" onClick={() => run(() => api.demoOccupancy({ facilityId: taksim.id, delta: -1 }))}>
              Free +1
            </Button>
            <Button variant="outline" onClick={() => run(() => api.demoHighDemand({ facilityId: taksim.id }))}>
              Trigger high demand
            </Button>
            <Button variant="outline" onClick={() => run(() => api.simulateHardware({ command: "barrier_open", facilityId: taksim.id }))}>
              Open barrier
            </Button>
            <Button variant="outline" onClick={() => run(() => api.simulateHardware({ command: "device_fail", facilityId: taksim.id, deviceId: "TAKSIM-LED-01" }))}>
              Device failure
            </Button>
            <Button variant="outline" onClick={() => run(() => api.simulateHardware({ command: "device_restore", facilityId: taksim.id, deviceId: "TAKSIM-LED-01" }))}>
              Restore device
            </Button>
          </>
        )}
      </div>
      {reset.isSuccess && <Card className="mt-4">Demo restored. Taksim should show 120 spaces with 36 available.</Card>}
      {reset.error && <Card className="mt-4">Reset requires ADMIN and DEMO_MODE=true. {reset.error.message}</Card>}
    </Shell>
  );
}
