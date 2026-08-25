import { AppShell } from "@/components/app-shell";

export default function Privacy() {
  return (
    <AppShell>
      <h1 className="text-3xl font-semibold">Privacy (POC)</h1>
      <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
        Demo accounts store hashed passwords and booking history locally in the POC database. No production payment PAN is collected.
      </p>
    </AppShell>
  );
}
