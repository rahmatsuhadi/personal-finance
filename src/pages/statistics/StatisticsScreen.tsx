import { useState } from "react";
import { cn, formatIDR } from "@/lib/utils";
import { BarChart3, ChevronLeft, ChevronRight, Target, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useBudgetProgress } from "@/hooks/useBudgetProgress";
import { BrutalProgressBar, EmptyState, SmallIconButton } from "@/components/atoms";
import { SummaryCard } from "@/components/molecules";
import { CategoryChartSection } from "@/components/organisms";
import { MainPageTemplate } from "@/components/templates";
import { useNavigate } from "react-router-dom";
import { useStatisticsData, type Period } from "@/hooks/useStatisticsData";
import { getColorToken } from "@/lib/colorMap";

function formatDeltaLabel(
  deltaPercent: number | null,
  previousTotal: number,
  period: Period
): string | undefined {
  const vsLabel = period === "month" ? "vs periode lalu" : "vs thn lalu";
  if (deltaPercent !== null) {
    const sign = deltaPercent > 0 ? "+" : "";
    return `${sign}${deltaPercent}% ${vsLabel}`;
  }
  if (previousTotal === 0) return undefined;
  return undefined;
}

// ─── StatisticsScreen ─────────────────────────────────────────────────────────

export function StatisticsScreen() {
  const [period, setPeriod] = useState<Period>("month");
  const [offset, setOffset] = useState(0);
  const {
    transactions,
    periodLabel,
    incomeTotal,
    expenseTotal,
    netBalance,
    prevIncomeTotal,
    prevExpenseTotal,
    incomeDeltaPercent,
    expenseDeltaPercent,
    slices,
  } = useStatisticsData(period, offset);

  const [viewMode, setViewMode] = useState<"category" | "budget">("category");
  const { progresses } = useBudgetProgress();
  const navigate = useNavigate();

  function handlePeriodSwitch(nextPeriod: Period) {
    setPeriod(nextPeriod);
    setOffset(0);
  }

  const iconRegistry = LucideIcons as unknown as Record<string, LucideIcon | undefined>;

  return (
    <MainPageTemplate
      title="Statistik"
      headerActions={
        <span className="rounded-full border border-divider bg-surface-subtle px-2.5 py-1 text-[11px] font-bold text-ink-muted truncate max-w-[160px]">
          {periodLabel}
        </span>
      }
      bottomPadding="large"
    >
      {/* ── Period Selector ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2 px-4 pt-3">
        {(["month", "year"] as Period[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => handlePeriodSwitch(p)}
            className={cn(
              "rounded-[8px] border-[1.5px] border-ink-primary py-2 text-xs font-bold tactile-sm cursor-pointer",
              period === p
                ? "bg-brand-lime text-ink-primary"
                : "bg-surface-card text-ink-muted"
            )}
          >
            {p === "month" ? "Bulanan" : "Tahunan"}
          </button>
        ))}
      </div>

      {/* ── Period Navigator (Prev / Next) ──────────────────────────────────── */}
      <div className="px-4 pt-2.5">
        <div className="flex items-center justify-between gap-2 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card px-3 py-2 shadow-brutal-sm">
          <SmallIconButton
            onClick={() => setOffset((o) => o - 1)}
            icon={ChevronLeft}
            variant="white"
            size="sm"
            aria-label="Periode sebelumnya"
          />

          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-xs font-bold text-ink-primary truncate">
              {periodLabel}
            </span>
            {offset !== 0 && (
              <button
                type="button"
                onClick={() => setOffset(0)}
                className="rounded-full border-[1.5px] border-ink-primary bg-brand-lime px-2.5 py-0.5 text-[11px] font-bold text-ink-primary tactile-sm cursor-pointer shrink-0"
              >
                Sekarang
              </button>
            )}
          </div>

          <SmallIconButton
            onClick={() => setOffset((o) => Math.min(0, o + 1))}
            icon={ChevronRight}
            variant="white"
            size="sm"
            disabled={offset >= 0}
            aria-label="Periode berikutnya"
            className={offset >= 0 ? "opacity-30 pointer-events-none" : ""}
          />
        </div>
      </div>

      {/* ── Summary Cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 px-4 pt-3">
        <SummaryCard
          label="Total Pemasukan"
          value={formatIDR(incomeTotal)}
          subtitle={formatDeltaLabel(incomeDeltaPercent, prevIncomeTotal, period)}
          bgColor="bg-sem-income-surface text-sem-income"
        />
        <SummaryCard
          label="Total Pengeluaran"
          value={formatIDR(expenseTotal)}
          subtitle={formatDeltaLabel(expenseDeltaPercent, prevExpenseTotal, period)}
          bgColor="bg-sem-expense-surface text-sem-expense"
        />
        <SummaryCard
          label="Saldo Bersih"
          value={formatIDR(netBalance)}
          bgColor={
            netBalance >= 0
              ? "bg-brand-lime text-ink-primary"
              : "bg-sem-warning-surface text-sem-warning"
          }
        />
        <SummaryCard
          label="Total Transaksi"
          value={`${transactions.length} transaksi`}
          bgColor="bg-surface-card text-ink-primary"
        />
      </div>

      {/* ── View Toggle ──────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 bg-surface-canvas px-4 py-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setViewMode("category")}
            className={cn(
              "rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-xs font-bold tactile-sm flex items-center justify-center gap-1.5 cursor-pointer",
              viewMode === "category"
                ? "bg-ink-primary text-brand-lime"
                : "bg-surface-card text-ink-muted"
            )}
          >
            <BarChart3 size={16} strokeWidth={2.5} />
            Grafik Kategori
          </button>
          <button
            type="button"
            onClick={() => setViewMode("budget")}
            className={cn(
              "rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-xs font-bold tactile-sm flex items-center justify-center gap-1.5 cursor-pointer",
              viewMode === "budget"
                ? "bg-ink-primary text-brand-lime"
                : "bg-surface-card text-ink-muted"
            )}
          >
            <Target size={16} strokeWidth={2.5} />
            Pantau Anggaran
          </button>
        </div>
      </div>

      {viewMode === "category" ? (
        <CategoryChartSection
          slices={slices}
          expenseTotal={expenseTotal}
          onTransactionClick={(tx) => navigate(`/transaction/${tx.id}`)}
        />
      ) : (
        <div className="px-4 pt-1 pb-4">
          <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted mb-3">
            Status Anggaran
          </p>
          {progresses.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Belum ada anggaran"
              description="Pantau batas pengeluaran dengan menambahkan anggaran baru."
              bgColor="bg-sem-warning-surface"
            />
          ) : (
            <div className="flex flex-col gap-3">
              {progresses.map((p) => {
                const firstCat = p.categories[0];
                const tok = getColorToken(firstCat?.colorClass);
                const IconComp =
                  (firstCat?.icon ? iconRegistry[firstCat.icon] : undefined) ?? Target;
                return (
                  <button
                    key={p.budget.id}
                    type="button"
                    onClick={() => navigate(`/budgets/${p.budget.id}`)}
                    className="flex flex-col gap-2.5 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5 shadow-brutal-sm tactile-sm cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={cn(
                            "h-9 w-9 shrink-0 flex items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary",
                            tok.surfaceClass
                          )}
                        >
                          <IconComp size={16} strokeWidth={2.5} className={tok.inkClass} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold text-ink-primary truncate">
                            {p.budget.name || firstCat?.name || "Anggaran"}
                          </span>
                          <span className="text-[11px] font-semibold text-ink-muted truncate">
                            {p.periodLabel}
                            {p.categories.length > 1 && ` • ${p.categories.length} Kategori`}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-ink-primary tabular-nums shrink-0">
                        {p.percentage.toFixed(0)}%
                      </span>
                    </div>

                    <BrutalProgressBar percentage={p.percentage} status={p.status} />

                    <div className="flex items-center justify-between text-[11px] font-semibold text-ink-muted font-mono tabular-nums">
                      <span>{formatIDR(p.spent)}</span>
                      <span>Target: {formatIDR(p.budget.amount)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </MainPageTemplate>
  );
}
