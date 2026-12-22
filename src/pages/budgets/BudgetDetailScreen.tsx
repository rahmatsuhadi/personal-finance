import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { liveQuery } from "dexie";
import {
  endOfWeek,
  endOfYear,
  format,
  startOfWeek,
  startOfYear,
  subWeeks,
  subYears,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Pencil } from "lucide-react";
import { db, type Transaction } from "@/db/db";
import { useBudgetProgress } from "@/hooks/useBudgetProgress";
import { useBillingCycle } from "@/hooks/useBillingCycle";
import { getCycleRangeForDate, parseLocalDate, shiftCycleDate } from "@/lib/dateCycle";
import { getColorToken } from "@/lib/colorMap";
import { cn, formatIDR } from "@/lib/utils";
import { BrutalProgressBar, SmallIconButton } from "@/components/atoms";
import { FormPageTemplate } from "@/components/templates";

interface HistoryPoint {
  name: string;
  amount: number;
  overBudget: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: HistoryPoint }>;
  label?: string;
}

function BudgetHistoryTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  const value = payload[0]?.value ?? 0;

  return (
    <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card px-2.5 py-1.5 shadow-brutal-sm">
      <p className="text-[11px] font-medium text-ink-muted">{label}</p>
      <p
        className={cn(
          "font-mono text-xs font-bold tabular-nums",
          point?.overBudget ? "text-sem-expense" : "text-ink-primary"
        )}
      >
        {formatIDR(value)}
      </p>
    </div>
  );
}

function formatCompactIDR(value: number): string {
  if (value === 0) return "0";
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const text = Number.isInteger(millions)
      ? `${millions}`
      : millions.toFixed(1).replace(".", ",");
    return `${text} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return `${value}`;
}

const CYCLE_LABELS: Record<"weekly" | "monthly" | "yearly", string> = {
  weekly: "Mingguan",
  monthly: "Bulanan",
  yearly: "Tahunan",
};

export function BudgetDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { progresses } = useBudgetProgress();
  const { billingStartDay } = useBillingCycle();
  const progress = progresses.find((p) => p.budget.id === id) ?? null;

  const [historyData, setHistoryData] = useState<HistoryPoint[]>([]);
  const [currentTransactions, setCurrentTransactions] = useState<Transaction[]>([]);

  const budgetCycle = progress?.budget.cycle;
  const budgetAmount = progress?.budget.amount ?? 0;
  const catIdsKey = progress
    ? progress.categories
        .map((c) => c.id)
        .sort()
        .join(",")
    : "";

  useEffect(() => {
    if (!budgetCycle || !catIdsKey) return;
    const catIds = catIdsKey.split(",");

    const subHistory = liveQuery(async () => {
      const results: HistoryPoint[] = [];
      const txs = await db.transactions.where("categoryId").anyOf(catIds).toArray();

      for (let i = 4; i >= 0; i--) {
        let label = "";
        let startStr: string;
        let endStr: string;
        const now = new Date();

        if (budgetCycle === "weekly") {
          const d = subWeeks(now, i);
          startStr = format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
          endStr = format(endOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
          label = `M${format(d, "w")}`;
        } else if (budgetCycle === "yearly") {
          const d = subYears(now, i);
          startStr = format(startOfYear(d), "yyyy-MM-dd");
          endStr = format(endOfYear(d), "yyyy-MM-dd");
          label = format(d, "yyyy");
        } else {
          const ref = shiftCycleDate(now, -i, billingStartDay);
          const range = getCycleRangeForDate(ref, billingStartDay);
          startStr = range.startStr;
          endStr = range.endStr;
          label =
            billingStartDay > 1
              ? format(range.startDate, "d MMM", { locale: idLocale })
              : format(range.startDate, "MMM", { locale: idLocale });
        }

        const total = txs
          .filter((t) => t.type === "expense" && t.date >= startStr && t.date <= endStr)
          .reduce((sum, t) => sum + t.amount, 0);

        results.push({
          name: label,
          amount: total,
          overBudget: budgetAmount > 0 && total > budgetAmount,
        });
      }

      return results;
    }).subscribe({
      next: (data) => setHistoryData(data),
      error: () => {},
    });

    const subTxs = liveQuery(async () => {
      let startStr: string;
      let endStr: string;
      const now = new Date();

      if (budgetCycle === "weekly") {
        startStr = format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
        endStr = format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
      } else if (budgetCycle === "yearly") {
        startStr = format(startOfYear(now), "yyyy-MM-dd");
        endStr = format(endOfYear(now), "yyyy-MM-dd");
      } else {
        const range = getCycleRangeForDate(now, billingStartDay);
        startStr = range.startStr;
        endStr = range.endStr;
      }

      const txs = await db.transactions.where("categoryId").anyOf(catIds).toArray();

      return txs
        .filter((t) => t.type === "expense" && t.date >= startStr && t.date <= endStr)
        .sort((a, b) => b.date.localeCompare(a.date));
    }).subscribe({
      next: (data) => setCurrentTransactions(data),
      error: () => {},
    });

    return () => {
      subHistory.unsubscribe();
      subTxs.unsubscribe();
    };
  }, [budgetCycle, budgetAmount, catIdsKey, billingStartDay]);

  const editAction = id ? (
    <SmallIconButton
      icon={Pencil}
      variant="white"
      size="sm"
      aria-label="Edit anggaran"
      onClick={() => navigate(`/settings/budgets/edit/${id}`)}
    />
  ) : undefined;

  if (!progress) {
    return (
      <FormPageTemplate
        title="Detail anggaran"
        onBack={() => navigate(-1)}
        headerAction={editAction}
      >
        <div className="flex flex-1 items-center justify-center p-6">
          <p className="text-sm font-semibold text-ink-muted">
            Memuat data anggaran...
          </p>
        </div>
      </FormPageTemplate>
    );
  }

  const cycleLabel = CYCLE_LABELS[progress.budget.cycle];
  const budgetName = progress.budget.name || progress.categories[0]?.name || "Anggaran";
  const isOverBudget = progress.spent > progress.budget.amount;
  const remainingDisplay = isOverBudget
    ? progress.spent - progress.budget.amount
    : progress.remaining;

  const stripClass =
    progress.status === "critical"
      ? "bg-sem-expense"
      : progress.status === "warning"
        ? "bg-brand-lime"
        : "bg-sem-income";

  const pctClass =
    progress.status === "critical"
      ? "text-sem-expense"
      : progress.status === "warning"
        ? "text-ink-primary"
        : "text-sem-income";

  const maxHistoryValue = historyData.reduce((max, item) => Math.max(max, item.amount), 0);
  const yMax = Math.ceil(Math.max(progress.budget.amount, maxHistoryValue, 1000) * 1.15);

  return (
    <FormPageTemplate
      title="Detail anggaran"
      onBack={() => navigate(-1)}
      headerAction={editAction}
    >
      <div className="flex flex-col gap-4 p-4 pb-8">
        {/* ── Unified Progress Hero Card ─────────────────────────────────── */}
        <div className="flex overflow-hidden rounded-[8px] border-2 border-ink-primary bg-surface-card shadow-brutal-md">
          <div className={cn("w-1.5 shrink-0 rounded-none", stripClass)} />

          <div className="flex-1 min-w-0">
            <div className="flex flex-col gap-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="font-display text-[18px] font-bold text-ink-primary truncate">
                      {budgetName}
                    </h2>
                    <span className="shrink-0 rounded-[4px] border border-divider bg-surface-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                      {cycleLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-ink-muted truncate">
                    {progress.periodLabel}
                    {progress.categories.length > 1 && `, ${progress.categories.length} kategori`}
                  </p>
                </div>

                <span
                  className={cn(
                    "font-mono text-xs font-bold tabular-nums shrink-0 mt-1",
                    pctClass
                  )}
                >
                  {progress.percentage.toFixed(0)}% terpakai
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono text-[18px] font-bold text-ink-primary tabular-nums">
                  {formatIDR(progress.spent)}
                </span>
                <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                  dari {formatIDR(progress.budget.amount)}
                </span>
              </div>

              <BrutalProgressBar percentage={progress.percentage} status={progress.status} />
            </div>

            <div className="grid grid-cols-2 divide-x divide-divider border-t border-divider">
              <div className="px-4 py-3 min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">
                  {isOverBudget ? "Melebihi batas" : "Sisa anggaran"}
                </p>
                <p
                  className={cn(
                    "mt-0.5 font-mono text-sm font-bold tabular-nums truncate",
                    isOverBudget || progress.status === "critical"
                      ? "text-sem-expense"
                      : "text-ink-primary"
                  )}
                >
                  {formatIDR(remainingDisplay)}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
                  {progress.remainingDays} hari tersisa
                </p>
              </div>

              <div className="px-4 py-3 min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">
                  Batas aman per hari
                </p>
                <p
                  className={cn(
                    "mt-0.5 font-mono text-sm font-bold tabular-nums truncate",
                    progress.safeDailyLimit > 0 ? "text-sem-income" : "text-ink-muted"
                  )}
                >
                  {formatIDR(Math.round(progress.safeDailyLimit))}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                  Per hari
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── 5-Period History Bar Chart ─────────────────────────────────── */}
        <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-4 shadow-brutal-md">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-ink-primary">
                Histori 5 periode
              </h3>
              <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                Siklus {cycleLabel.toLowerCase()}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-0.5 w-3 rounded-none bg-sem-expense" />
              <span className="font-mono text-[11px] font-semibold text-sem-expense tabular-nums">
                Batas {formatCompactIDR(progress.budget.amount)}
              </span>
            </div>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historyData} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D3D0C4" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{
                    fontSize: 11,
                    fontWeight: 600,
                    fill: "#525048",
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                  axisLine={{ stroke: "#20211E", strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, yMax]}
                  width={52}
                  tick={{
                    fontSize: 11,
                    fontWeight: 500,
                    fill: "#525048",
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                  tickFormatter={(val: number) => formatCompactIDR(val)}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(32, 33, 30, 0.06)" }}
                  content={<BudgetHistoryTooltip />}
                />
                <ReferenceLine
                  y={progress.budget.amount}
                  stroke="#B94B43"
                  strokeDasharray="4 3"
                  strokeWidth={1.5}
                />
                <Bar
                  dataKey="amount"
                  stroke="#20211E"
                  strokeWidth={1.5}
                  radius={[2, 2, 0, 0]}
                  maxBarSize={36}
                >
                  {historyData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.overBudget ? "#B94B43" : "#3559B7"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Cycle Transaction Ledger ───────────────────────────────────── */}
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-ink-primary">
              Transaksi siklus ini
            </h3>
            <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
              {currentTransactions.length} catatan
            </span>
          </div>

          {currentTransactions.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-ink-primary bg-surface-card p-6 text-center">
              <p className="text-xs font-semibold text-ink-muted">
                Belum ada transaksi pada siklus ini.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
              {currentTransactions.map((tx) => {
                const categoryMatch = progress.categories.find((c) => c.id === tx.categoryId);
                const categoryName = categoryMatch?.name ?? "Tanpa kategori";
                const tok = getColorToken(categoryMatch?.colorClass);

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => navigate(`/transaction/${tx.id}`)}
                    className="flex w-full items-stretch bg-surface-card text-left tactile-flat cursor-pointer"
                  >
                    <div
                      className="w-1 shrink-0 rounded-none"
                      style={{ backgroundColor: tok.accentHex }}
                    />

                    <div className="flex flex-1 min-w-0 items-center justify-between gap-3 px-3.5 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-ink-primary truncate">
                          {tx.description || categoryName}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-ink-muted truncate">
                          {format(parseLocalDate(tx.date), "d MMM yyyy", { locale: idLocale })}
                          {tx.description && `, ${categoryName}`}
                        </p>
                      </div>

                      <span className="font-mono text-sm font-bold text-sem-expense tabular-nums shrink-0">
                        -{formatIDR(tx.amount)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </FormPageTemplate>
  );
}
