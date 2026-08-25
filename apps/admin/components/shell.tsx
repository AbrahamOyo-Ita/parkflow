"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api, clearToken, getToken } from "@/lib/api";
import { useEffect, useState } from "react";

const links = [
  ["/", "Overview"],
  ["/occupancy", "Live occupancy"],
  ["/bookings", "Bookings"],
  ["/devices", "Hardware"],
  ["/analytics", "Analytics"],
  ["/facilities", "Facilities"],
  ["/users", "Users"],
  ["/audit", "Audit"],
  ["/demo", "Demo controls"],
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!getToken()) router.replace("/login");
    else setOk(true);
  }, [router]);
  if (!ok) return <p className="p-8 text-sm">Loading operator portal…</p>;
  return (
    <div className="min-h-screen md:pl-64">
      <aside className="border-b border-[var(--border)] bg-primary text-white md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0">
        <div className="px-5 py-6">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Operator</p>
          <h1 className="text-2xl font-semibold">ParkFlow</h1>
        </div>
        <nav className="flex flex-wrap gap-1 px-3 pb-4 md:flex-col">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm ${path === href ? "bg-white/15" : "text-white/80 hover:bg-white/10"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <button
          className="px-5 pb-6 text-sm text-white/70"
          onClick={async () => {
            await api.logout().catch(() => undefined);
            clearToken();
            router.replace("/login");
          }}
        >
          Sign out
        </button>
      </aside>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
