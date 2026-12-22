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
    default: "bg-surface-hero text-surface-card",
    income: "bg-sem-income-surface text-sem-income",
    expense: "bg-sem-expense-surface text-sem-expense",
    transfer: "bg-sem-transfer-surface text-sem-transfer",
    currency: "bg-surface-sand text-ink-primary",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[4px] border border-ink-primary px-2 py-0.5",
        "text-[11px] font-bold leading-none",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
