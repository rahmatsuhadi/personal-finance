import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, ChevronLeft, ChevronRight, Plus, Target } from "lucide-react";
import { cn, formatIDR } from "@/lib/utils";
import { useBudgetProgress } from "@/hooks/useBudgetProgress";
import { useStatisticsData, type Period } from "@/hooks/useStatisticsData";
import { BrutalProgressBar, EmptyState } from "@/components/atoms";
import { CategoryChartSection } from "@/components/organisms";
import { MainPageTemplate } from "@/components/templates";

const CYCLE_LABELS: Record<"weekly" | "monthly" | "yearly", string> = {
  weekly: "Mingguan",
  monthly: "Bulanan",
  yearly: "Tahunan",
};

function formatDeltaLabel(
  deltaPercent: number | null,
  period: Period
): string {
  if (deltaPercent === null) {
    return period === "month" ? "Tanpa pembanding" : "Tanpa data thn lalu";
  }
  const sign = deltaPercent > 0 ? "+" : "";
  const vsLabel = period === "month" ? "vs bln lalu" : "vs thn lalu";
  return `${sign}${deltaPercent}% ${vsLabel}`;
}

export function StatisticsScreen() {
  const [period, setPeriod] = useState<Period>("month");
  const [offset, setOffset] = useState(0);
  const [viewMode, setViewMode] = useState<"category" | "budget">("category");

  const {
    transactions,
    periodLabel,
    incomeTotal,
    expenseTotal,
    netBalance,
    incomeDeltaPercent,
    expenseDeltaPercent,
    slices,
  } = useStatisticsData(period, offset);

  const { progresses } = useBudgetProgress();
  const navigate = useNavigate();

  function handlePeriodSwitch(nextPeriod: Period) {
    setPeriod(nextPeriod);
    setOffset(0);
  }

  const savingRatio =
    incomeTotal > 0 ? Math.round(((incomeTotal - expenseTotal) / incomeTotal) * 100) : null;

  const incomeDeltaColor =
    incomeDeltaPercent === null
      ? "text-ink-muted"
      : incomeDeltaPercent >= 0
        ? "text-sem-income"
        : "text-sem-expense";

  // Expense delta polarity: naik = merah (buruk), turun = hijau (hemat).
  const expenseDeltaColor =
    expenseDeltaPercent === null || expenseDeltaPercent === 0
      ? "text-ink-muted"
      : expenseDeltaPercent > 0
        ? "text-sem-expense"
        : "text-sem-income";

  return (
    <MainPageTemplate
      headerContent={
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-[18px] font-bold tracking-tight text-ink-primary truncate">
            Statistik
          </h1>
          <div
            role="tablist"
            aria-label="Periode statistik"
            className="inline-flex shrink-0 items-center rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-0.5"
          >
            {(["month", "year"] as Period[]).map((p) => {
              const isActive = period === p;
              return (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handlePeriodSwitch(p)}
                  className={cn(
                    "rounded-[6px] px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer",
                    isActive
                      ? "bg-surface-hero text-surface-card"
                      : "bg-transparent text-ink-muted hover:text-ink-primary"
                  )}
                >
                  {p === "month" ? "Bulanan" : "Tahunan"}
                </button>
              );
            })}
          </div>
        </div>
      }
      bottomPadding="large"
    >
      {/* ── Period Navigator Bar ───────────────────────────────────────────── */}
      <div className="px-4 pt-2">
        <div className="flex items-center justify-between gap-2 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card px-2 py-1.5">
          <button
            type="button"
            onClick={() => setOffset((o) => o - 1)}
            aria-label="Periode sebelumnya"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-ink-primary tactile-flat cursor-pointer"
          >
            <ChevronLeft size={16} strokeWidth={2.25} />
          </button>

          <div className="flex items-center justify-center gap-2 min-w-0 flex-1">
            <span className="font-display text-sm font-bold text-ink-primary truncate">
              {periodLabel}
            </span>
            {offset !== 0 && (
              <button
                type="button"
                onClick={() => setOffset(0)}
                className="rounded-[4px] border border-ink-primary bg-brand-lime px-2 py-0.5 text-[11px] font-bold text-ink-primary tactile-flat cursor-pointer shrink-0"
              >
                Sekarang
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOffset((o) => Math.min(0, o + 1))}
            disabled={offset >= 0}
            aria-label="Periode berikutnya"
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-ink-primary tactile-flat cursor-pointer",
              offset >= 0 && "opacity-30 pointer-events-none"
            )}
          >
            <ChevronRight size={16} strokeWidth={2.25} />
          </button>
        </div>
      </div>

      {/* ── Unified 2×2 Swiss KPI Grid ─────────────────────────────────────── */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-2 overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card">
          {/* Pemasukan */}
          <div className="border-r border-b border-divider px-3.5 py-3 min-w-0">
            <p className="text-[11px] font-medium text-ink-muted">Pemasukan</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-sem-income tabular-nums truncate">
              {incomeTotal > 0 ? `+${formatIDR(incomeTotal)}` : formatIDR(0)}
            </p>
            <p className={cn("mt-0.5 text-[11px] font-medium tabular-nums truncate", incomeDeltaColor)}>
              {formatDeltaLabel(incomeDeltaPercent, period)}
            </p>
          </div>

          {/* Pengeluaran */}
          <div className="border-b border-divider px-3.5 py-3 min-w-0">
            <p className="text-[11px] font-medium text-ink-muted">Pengeluaran</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-sem-expense tabular-nums truncate">
              {expenseTotal > 0 ? `-${formatIDR(expenseTotal)}` : formatIDR(0)}
            </p>
            <p className={cn("mt-0.5 text-[11px] font-medium tabular-nums truncate", expenseDeltaColor)}>
              {formatDeltaLabel(expenseDeltaPercent, period)}
            </p>
          </div>

          {/* Arus kas bersih */}
          <div className="border-r border-divider px-3.5 py-3 min-w-0">
            <p className="text-[11px] font-medium text-ink-muted">Arus kas bersih</p>
            <p
              className={cn(
                "mt-0.5 font-mono text-sm font-bold tabular-nums truncate",
                netBalance < 0 ? "text-sem-expense" : "text-ink-primary"
              )}
            >
              {formatIDR(netBalance)}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-ink-muted truncate">
              {netBalance > 0 ? "Surplus" : netBalance < 0 ? "Defisit" : "Imbang"}
            </p>
          </div>

          {/* Rasio hemat */}
          <div className="px-3.5 py-3 min-w-0">
            <p className="text-[11px] font-medium text-ink-muted">Rasio hemat</p>
            <p
              className={cn(
                "mt-0.5 font-mono text-sm font-bold tabular-nums truncate",
                savingRatio === null
                  ? "text-ink-muted"
                  : savingRatio < 0
                    ? "text-sem-expense"
                    : savingRatio >= 20
                      ? "text-sem-income"
                      : "text-ink-primary"
              )}
            >
              {savingRatio === null ? "-" : `${savingRatio}%`}
            </p>
            <p className="mt-0.5 font-mono text-[11px] font-medium text-ink-muted tabular-nums truncate">
              {transactions.length} transaksi
            </p>
          </div>
        </div>
      </div>

      {/* ── 2-Tab Segmented Switch ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 bg-surface-canvas px-4 py-3">
        <div
          role="tablist"
          aria-label="Tampilan statistik"
          className="grid grid-cols-2 gap-1 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "category"}
            onClick={() => setViewMode("category")}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-[6px] border py-2 text-xs font-bold transition-colors cursor-pointer",
              viewMode === "category"
                ? "bg-surface-sand border-ink-primary text-ink-primary"
                : "bg-transparent border-transparent text-ink-muted hover:text-ink-primary"
            )}
          >
            <BarChart3 size={14} strokeWidth={2.25} />
            Grafik kategori
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "budget"}
            onClick={() => setViewMode("budget")}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-[6px] border py-2 text-xs font-bold transition-colors cursor-pointer",
              viewMode === "budget"
                ? "bg-surface-sand border-ink-primary text-ink-primary"
                : "bg-transparent border-transparent text-ink-muted hover:text-ink-primary"
            )}
          >
            <Target size={14} strokeWidth={2.25} />
            Pantau anggaran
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
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-ink-primary">
              Status anggaran
            </h2>
            <button
              type="button"
              onClick={() => navigate("/settings/budgets")}
              className="text-xs font-semibold text-ink-muted hover:text-ink-primary cursor-pointer"
            >
              Atur anggaran
            </button>
          </div>

          {progresses.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Belum ada anggaran"
              description="Pantau batas pengeluaran dengan menambahkan anggaran baru."
              onClick={() => navigate("/settings/budgets/add")}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {progresses.map((p) => {
                const firstCat = p.categories[0];
                const isOver = p.spent > p.budget.amount;
                const remainingAmount = isOver ? p.spent - p.budget.amount : p.remaining;

                const tier =
                  p.status === "critical"
                    ? {
                        cardClass: "border-[1.5px] border-ink-primary shadow-brutal-md",
                        stripClass: "bg-sem-expense",
                        pctClass: "text-sem-expense",
                        badgeClass: "border-sem-expense bg-surface-card text-sem-expense",
                        badgeLabel: isOver ? "Melebihi batas" : "Hampir habis",
                        footerClass: "text-sem-expense",
                      }
                    : p.status === "warning"
                      ? {
                          cardClass: "border-[1.5px] border-ink-primary",
                          stripClass: "bg-brand-lime",
                          pctClass: "text-ink-primary",
                          badgeClass: "border-ink-primary bg-surface-sand text-ink-primary",
                          badgeLabel: "Perhatian",
                          footerClass: "text-ink-primary",
                        }
                      : {
                          cardClass: "border border-ink-primary",
                          stripClass: "bg-sem-income",
                          pctClass: "text-sem-income",
                          badgeClass: "border-sem-income bg-surface-card text-sem-income",
                          badgeLabel: "Aman",
                          footerClass: "text-sem-income",
                        };

                return (
                  <button
                    key={p.budget.id}
                    type="button"
                    onClick={() => navigate(`/budgets/${p.budget.id}`)}
                    className={cn(
                      "flex w-full items-stretch overflow-hidden rounded-[8px] bg-surface-card text-left tactile-flat cursor-pointer",
                      tier.cardClass
                    )}
                  >
                    <div className={cn("w-1.5 shrink-0 rounded-none", tier.stripClass)} />

                    <div className="flex flex-1 min-w-0 flex-col gap-2.5 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-sm font-bold text-ink-primary truncate">
                              {p.budget.name || firstCat?.name || "Anggaran"}
                            </span>
                            <span className="shrink-0 rounded-[4px] border border-divider bg-surface-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                              {CYCLE_LABELS[p.budget.cycle]}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-ink-muted truncate">
                            {p.periodLabel}
                            {p.categories.length > 1 && `, ${p.categories.length} kategori`}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={cn(
                              "font-mono text-sm font-bold tabular-nums leading-tight",
                              tier.pctClass
                            )}
                          >
                            {p.percentage.toFixed(0)}%
                          </span>
                          <span
                            className={cn(
                              "rounded-[4px] border px-1.5 py-0.5 text-[11px] font-semibold leading-none",
                              tier.badgeClass
                            )}
                          >
                            {tier.badgeLabel}
                          </span>
                        </div>
                      </div>

                      <BrutalProgressBar percentage={p.percentage} status={p.status} />

                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                        <span className="font-medium text-ink-muted truncate">
                          {formatIDR(p.spent)} / {formatIDR(p.budget.amount)}
                        </span>
                        <span className={cn("font-semibold shrink-0", tier.footerClass)}>
                          {isOver ? `Lewat ${formatIDR(remainingAmount)}` : `Sisa ${formatIDR(remainingAmount)}`}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => navigate("/settings/budgets/add")}
                className="flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-ink-primary bg-surface-card py-3 text-xs font-bold text-ink-primary tactile-flat cursor-pointer"
              >
                <Plus size={14} strokeWidth={2.5} />
                Tambah anggaran baru
              </button>
            </div>
          )}
        </div>
      )}
    </MainPageTemplate>
  );
}
