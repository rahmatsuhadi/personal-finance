import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

export interface BudgetAlertBannerProps {
  budgetLabel: string;
  status: "critical" | "warning";
  percentage: number;
  onClick?: () => void;
  className?: string;
}

export function BudgetAlertBanner({
  budgetLabel,
  status,
  percentage,
  onClick,
  className,
}: BudgetAlertBannerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-[8px] border-[1.5px] border-ink-primary px-3.5 py-2.5 flex items-center justify-between gap-2 tactile-sm text-left cursor-pointer",
        status === "critical"
          ? "bg-sem-expense-surface text-sem-expense"
          : "bg-sem-warning-surface text-sem-warning",
        className
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertTriangle
          size={16}
          strokeWidth={2.5}
          className={cn("shrink-0", status === "warning" && "text-sem-warning-icon")}
        />
        <span className="text-xs font-bold leading-snug">
          Anggaran {budgetLabel} {status === "critical" ? "Kritis" : "Hampir Habis"}
        </span>
      </div>
      <span className="font-mono text-xs font-bold tabular-nums shrink-0">
        {percentage.toFixed(0)}%
      </span>
    </button>
  );
}
