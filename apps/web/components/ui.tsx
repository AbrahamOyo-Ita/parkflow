import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from "react";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "outline" }) {
  const styles = {
    primary: "bg-primary text-white hover:bg-[#164954]",
    ghost: "bg-transparent text-primary hover:bg-black/5",
    danger: "bg-[#b42318] text-white hover:bg-[#8f1c12]",
    outline: "border border-[var(--border)] bg-[var(--card)] text-foreground hover:bg-black/5",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-2xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition hover:border-[#1a6b75]/40 focus:border-[#1a6b75]/50 disabled:bg-black/5 ${className}`}
      {...props}
    />
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "ok" | "warn" | "bad" | "neutral" | "info" }) {
  const map = {
    ok: "bg-[#e8f6ee] text-[#1f7a54]",
    warn: "bg-[#fff4d6] text-[#8a5b00]",
    bad: "bg-[#fde8e6] text-[#b42318]",
    info: "bg-[#e6f3f4] text-[#1a6b75]",
    neutral: "bg-[#eeeae2] text-[#3d4a4e]",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[tone]}`}>{children}</span>;
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-[var(--muted)]">{body}</p>
    </Card>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <Card className="border-[#f3c4c0]">
      <p className="text-sm text-[#b42318]">{message}</p>
    </Card>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-[#e8e2d6] ${className}`} />;
}
