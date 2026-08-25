"use client";

import { Shell } from "@/components/shell";
import { Card } from "@/components/ui";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export default function UsersPage() {
  const users = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => api.adminUsers() as Promise<{ id: string; email: string; role: string; firstName: string; lastName: string; status: string }[]>,
  });
  if (users.error) {
    return (
      <Shell>
        <Card>User directory is limited to ADMIN. Operator accounts stay scoped to assigned sites.</Card>
      </Shell>
    );
  }
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Users</h1>
      <table className="mt-4 w-full text-left text-sm">
        <thead>
          <tr className="text-[var(--muted)]">
            <th className="py-2">Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {users.data?.map((u) => (
            <tr key={u.id} className="border-t border-[var(--border)]">
              <td className="py-2">
                {u.firstName} {u.lastName}
              </td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Shell>
  );
}
