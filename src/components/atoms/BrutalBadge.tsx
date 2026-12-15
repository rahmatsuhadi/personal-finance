import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

// ─── Brutal Badge Atom ────────────────────────────────────────────────────────

interface BrutalBadgeProps {
  children: ReactNode;
  variant?: "default" | "income" | "expense" | "transfer" | "currency";
  className?: string;
}

export function BrutalBadge({
  children,
  variant = "default",
  className,
}: BrutalBadgeProps) {
  const variants = {
    default: "bg-ink-primary text-white",
    income: "bg-sem-income-surface text-sem-income",
    expense: "bg-sem-expense-surface text-sem-expense",
    transfer: "bg-sem-transfer-surface text-sem-transfer",
    currency: "bg-sem-warning-surface text-sem-warning",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border-[1.5px] border-ink-primary px-2.5 py-0.5",
        "text-[11px] font-bold tracking-[0.02em] shadow-brutal-sm",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
