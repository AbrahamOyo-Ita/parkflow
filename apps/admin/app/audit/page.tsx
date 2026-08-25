"use client";

import { Shell } from "@/components/shell";
import { Card } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";

export default function AuditPage() {
  const logs = useQuery({
    queryKey: ["admin", "audit"],
    queryFn: () => api.audit() as Promise<{ id: string; action: string; entity: string; entityId: string; createdAt: string; actor?: { email: string } }[]>,
  });
  if (logs.error) {
    return (
      <Shell>
        <Card>Audit log is an admin surface.</Card>
      </Shell>
    );
  }
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Audit log</h1>
      <ul className="mt-4 space-y-2 text-sm">
        {logs.data?.map((l) => (
          <li key={l.id} className="rounded-lg border border-[var(--border)] bg-white px-3 py-2">
            {formatDateTime(l.createdAt)} · {l.actor?.email ?? "system"} · {l.action} · {l.entity} {l.entityId}
          </li>
        ))}
        {logs.data?.length === 0 && <li>No audited actions yet.</li>}
      </ul>
    </Shell>
  );
}
