import type { ReactNode, ButtonHTMLAttributes } from "react";

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" }) {
  const v =
    variant === "primary"
      ? "bg-[#ece8df] text-[#0c1012] hover:bg-white"
      : "border border-[var(--border)] bg-transparent text-[#ece8df] hover:bg-white/5";
  return (
    <button className={`rounded-full px-4 py-2 text-sm font-medium tracking-tight disabled:opacity-50 ${v} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[22px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)] ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">{label}</p>
      <p className="font-display mt-2 text-3xl tabular">{value}</p>
      {hint && <p className="mt-1 text-xs text-[#8fbfa0]">{hint}</p>}
    </Card>
  );
}
