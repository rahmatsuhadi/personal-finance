import { Eye, EyeOff } from "lucide-react";
import { formatIDR } from "@/lib/utils";

export interface TotalBalanceCardProps {
  balance: number;
  cycleIncome?: number;
  cycleExpense?: number;
  cycleLabel?: string;
  hideBalance?: boolean;
  onToggleHideBalance?: () => void;
}

const MASKED_BALANCE = "Rp ••••••••";
const MASKED_COMPACT = "Rp ••••••";

export function TotalBalanceCard({
  balance,
  cycleIncome = 0,
  cycleExpense = 0,
  cycleLabel,
  hideBalance = false,
  onToggleHideBalance,
}: TotalBalanceCardProps) {
  const formattedIncome =
    cycleIncome > 0 ? `+${formatIDR(cycleIncome)}` : formatIDR(0);
  const formattedExpense =
    cycleExpense > 0 ? `-${formatIDR(cycleExpense)}` : formatIDR(0);

  return (
    <div className="px-4 pt-1.5">
      <div className="overflow-hidden rounded-[8px] border-2 border-ink-primary shadow-brutal-lg">
        {/* Top Hero Band */}
        <div className="relative overflow-hidden bg-surface-hero px-4 pt-3.5 pb-4">
          {/* Geometric Bauhaus Facets */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 112"
            fill="none"
            className="pointer-events-none absolute -right-1 bottom-0 h-full w-44"
            preserveAspectRatio="xMaxYMax slice"
          >
            <polygon points="48,112 96,42 152,42 152,112" fill="#233C31" />
            <polygon points="94,112 180,20 180,112" fill="#246B50" />
            <polygon points="118,22 162,22 140,56" fill="#263B32" />
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-on-dark-muted">
              Total saldo
            </span>

            <div className="flex items-center gap-2">
              {cycleLabel && (
                <span className="rounded-[4px] border border-[#3B5246] bg-surface-hero-pine px-2 py-0.5 text-[11px] font-medium text-ink-on-dark-muted whitespace-nowrap">
                  {cycleLabel}
                </span>
              )}

              {onToggleHideBalance && (
                <button
                  type="button"
                  onClick={onToggleHideBalance}
                  aria-label={hideBalance ? "Tampilkan saldo" : "Sembunyikan saldo"}
                  aria-pressed={hideBalance}
                  className="flex h-7 w-7 items-center justify-center rounded-[4px] text-ink-on-dark-muted hover:text-surface-card transition-colors cursor-pointer"
                >
                  {hideBalance ? (
                    <EyeOff size={16} strokeWidth={2} />
                  ) : (
                    <Eye size={16} strokeWidth={2} />
                  )}
                </button>
              )}
            </div>
          </div>

          <p className="relative z-10 mt-2 font-mono text-[28px] font-bold leading-tight tracking-tight text-surface-card tabular-nums truncate">
            {hideBalance ? MASKED_BALANCE : formatIDR(balance)}
          </p>
        </div>

        {/* Bottom Split Band — Surface background keeps #B94B43 WCAG AA */}
        <div className="grid grid-cols-2 divide-x divide-divider border-t-[1.5px] border-ink-primary bg-surface-card">
          <div className="min-w-0 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted">
              Masuk siklus ini
            </p>
            <p className="mt-0.5 font-mono text-[14px] font-bold leading-snug text-sem-income tabular-nums truncate">
              {hideBalance ? MASKED_COMPACT : formattedIncome}
            </p>
          </div>

          <div className="min-w-0 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted">
              Keluar siklus ini
            </p>
            <p className="mt-0.5 font-mono text-[14px] font-bold leading-snug text-sem-expense tabular-nums truncate">
              {hideBalance ? MASKED_COMPACT : formattedExpense}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
