import { AppShell } from "@/components/app-shell";

export default function Terms() {
  return (
    <AppShell>
      <h1 className="text-3xl font-semibold">Terms (POC)</h1>
      <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
        ParkFlow is a demonstration product. Facilities, occupancy, and payments are simulated. Do not use this system for live parking operations.
      </p>
    </AppShell>
  );
}
