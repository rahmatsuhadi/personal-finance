import { ChevronRight } from "lucide-react";
import { BrutalProgressBar } from "@/components/atoms/BrutalProgressBar";
import { cn, formatIDR } from "@/lib/utils";

export interface BudgetAlertBannerProps {
  budgetLabel: string;
  status: "critical" | "warning" | "safe";
  percentage: number;
  remaining?: number;
  onClick?: () => void;
  className?: string;
}

function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    const val = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",");
    return `${sign}Rp ${val} M`;
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",");
    return `${sign}Rp ${val} jt`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${sign}Rp ${val} rb`;
  }
  return `${sign}${formatIDR(abs)}`;
}

const STRIP_COLORS: Record<BudgetAlertBannerProps["status"], string> = {
  critical: "bg-sem-expense",
  warning: "bg-brand-lime",
  safe: "bg-sem-income",
};

export function BudgetAlertBanner({
  budgetLabel,
  status,
  percentage,
  remaining,
  onClick,
  className,
}: BudgetAlertBannerProps) {
  const titleText =
    status === "critical"
      ? `Anggaran ${budgetLabel} kritis`
      : status === "warning"
        ? `Anggaran ${budgetLabel} hampir habis`
        : `Anggaran ${budgetLabel}`;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card text-left cursor-pointer tactile-flat",
        className
      )}
    >
      <span
        className={cn("w-[6px] shrink-0 rounded-none", STRIP_COLORS[status])}
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xs font-bold leading-snug text-ink-primary truncate">
              {titleText}
            </span>
            {remaining !== undefined && (
              <span className="text-[11px] font-medium text-ink-muted whitespace-nowrap">
                Sisa {formatCompactIDR(remaining)}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <span
              className={cn(
                "font-mono text-xs font-bold tabular-nums",
                status === "critical" ? "text-sem-expense" : "text-ink-primary"
              )}
            >
              {percentage.toFixed(0)}%
            </span>
            <ChevronRight
              size={14}
              strokeWidth={2.5}
              className="text-ink-muted"
              aria-hidden="true"
            />
          </div>
        </div>

        <BrutalProgressBar
          percentage={percentage}
          status={status}
          className="mt-2 h-2"
        />
      </div>
    </button>
  );
}
