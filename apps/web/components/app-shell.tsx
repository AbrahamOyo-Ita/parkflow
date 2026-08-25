"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MapPinned, Ticket, Sparkles, User } from "lucide-react";
import { api, clearToken, getToken } from "@/lib/api";
import { useEffect, useState } from "react";

const items = [
  { href: "/explore", label: "Explore", icon: MapPinned },
  { href: "/bookings", label: "Bookings", icon: Ticket },
  { href: "/assistant", label: "AI Assistant", icon: Sparkles },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace("/login");
    else setReady(true);
  }, [router]);

  if (!ready) return <div className="p-8 text-sm text-[var(--muted)]">Loading ParkFlow…</div>;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-60">
      <aside className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--card)] md:inset-y-0 md:left-0 md:w-60 md:border-r md:border-t-0">
        <div className="hidden px-5 py-6 md:block">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Istanbul POC</p>
          <h1 className="mt-1 text-2xl font-semibold text-primary">ParkFlow</h1>
        </div>
        <nav className="flex justify-around md:flex-col md:gap-1 md:px-3">
          {items.map((item) => {
            const active = path.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`flex flex-col items-center gap-1 px-3 py-3 text-xs md:flex-row md:rounded-lg md:text-sm ${active ? "text-primary font-semibold" : "text-[var(--muted)]"}`}
              >
                <Icon size={18} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          className="mt-4 hidden px-6 text-sm text-[var(--muted)] md:block"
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
