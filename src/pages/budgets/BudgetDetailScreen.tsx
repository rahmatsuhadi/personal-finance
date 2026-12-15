import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/atoms/AppHeader";
import { useBudgetProgress } from "@/hooks/useBudgetProgress";
import { useBillingCycle } from "@/hooks/useBillingCycle";
import { getCycleRangeForDate, parseLocalDate, shiftCycleDate } from "@/lib/dateCycle";
import { formatIDR, cn } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { liveQuery } from "dexie";
import { db, type Transaction } from "@/db/db";
import {
  startOfWeek, endOfWeek, subWeeks,
  startOfYear, endOfYear, subYears,
  format
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type { LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { getColorToken } from "@/lib/colorMap";

export function BudgetDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Ambil semua progress, dan cari yang cocok dengan id anggaran
  const { progresses } = useBudgetProgress();
  const { billingStartDay } = useBillingCycle();
  const progress = progresses.find((p) => p.budget.id === id) || null;

  const [historyData, setHistoryData] = useState<any[]>([]);
  const [currentTransactions, setCurrentTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!progress) return;

    // Fetch past 5 periods as historical trend
    const subHistory = liveQuery(async () => {
      const results = [];
      const catIds = progress.categories.map(c => c.id);

      const txs = await db.transactions
        .where("categoryId")
        .anyOf(catIds)
        .toArray();

      for (let i = 4; i >= 0; i--) {
        let label = "";
        let startStr: string;
        let endStr: string;
        const now = new Date();

        if (progress.budget.cycle === "weekly") {
          const d = subWeeks(now, i);
          startStr = format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
          endStr = format(endOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
          label = `W${format(d, "w")}`;
        } else if (progress.budget.cycle === "yearly") {
          const d = subYears(now, i);
          startStr = format(startOfYear(d), "yyyy-MM-dd");
          endStr = format(endOfYear(d), "yyyy-MM-dd");
          label = format(d, "yyyy");
        } else {
          // monthly default (respects payday billingStartDay)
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
          .filter(t => t.type === "expense" && t.date >= startStr && t.date <= endStr)
          .reduce((sum, t) => sum + t.amount, 0);

        results.push({
          name: label,
          amount: total,
        });
      }
      return results;
    }).subscribe({
      next: (data) => setHistoryData(data),
      error: () => { },
    });

    // Fetch transactions for the current active period
    const subTxs = liveQuery(async () => {
      let startStr: string;
      let endStr: string;
      const now = new Date();

      if (progress.budget.cycle === "weekly") {
        startStr = format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
        endStr = format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
      } else if (progress.budget.cycle === "yearly") {
        startStr = format(startOfYear(now), "yyyy-MM-dd");
        endStr = format(endOfYear(now), "yyyy-MM-dd");
      } else {
        const range = getCycleRangeForDate(now, billingStartDay);
        startStr = range.startStr;
        endStr = range.endStr;
      }

      const catIds = progress.categories.map(c => c.id);

      const txs = await db.transactions
        .where("categoryId")
        .anyOf(catIds)
        .toArray();

      return txs
        .filter(t => t.type === "expense" && t.date >= startStr && t.date <= endStr)
        .sort((a, b) => b.date.localeCompare(a.date));
    }).subscribe({
      next: (data) => setCurrentTransactions(data),
      error: () => { },
    });

    return () => {
      subHistory.unsubscribe();
      subTxs.unsubscribe();
    };
  }, [progress, billingStartDay]);

  if (!progress) {
    return (
      <div className="flex flex-col h-full bg-surface-canvas">
        <AppHeader title="Detail Anggaran" onBack={() => navigate(-1)} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm font-bold text-ink-muted">Memuat data anggaran...</p>
        </div>
      </div>
    );
  }

  let cycleLabel = "";
  let dateRange = "";

  if (progress.budget.cycle === "weekly") {
    cycleLabel = "Mingguan";
    dateRange = progress.periodLabel;
  } else if (progress.budget.cycle === "yearly") {
    cycleLabel = "Tahunan";
    dateRange = progress.periodLabel;
  } else {
    cycleLabel = "Bulanan";
    dateRange = progress.periodLabel;
  }

  const budgetName = progress.budget.name || progress.categories[0]?.name || "Anggaran";

  return (
    <div className="flex flex-col h-full bg-surface-canvas">
      <AppHeader
        title={`Analitik: ${budgetName}`}
        onBack={() => navigate(-1)}
      />

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 pb-24">
        {/* Ringkasan Anggaran */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3 shadow-brutal-sm text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
              Sisa Anggaran
            </p>
            <p
              className={cn(
                "font-mono text-sm font-bold tabular-nums truncate mt-1",
                progress.remaining < 0 ? "text-sem-expense" : "text-ink-primary"
              )}
            >
              {formatIDR(progress.remaining)}
            </p>
          </div>
          <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3 shadow-brutal-sm text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
              Batas Aman / Hari
            </p>
            <p className="font-mono text-sm font-bold text-sem-income tabular-nums truncate mt-1">
              {formatIDR(progress.safeDailyLimit)}
            </p>
          </div>
        </div>

        {/* Grafik Analitik */}
        <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-4 shadow-brutal-md">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-primary">
              Histori Pengeluaran (5 Periode)
            </p>
            <p className="text-[11px] font-semibold text-ink-muted mt-1">
              Periode: {cycleLabel} ({dateRange})
            </p>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D6" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fontWeight: 600, fill: "#5C5850" }}
                  axisLine={{ stroke: "#111111", strokeWidth: 1.5 }}
                />
                <YAxis
                  tick={{ fontSize: 11, fontWeight: 600, fill: "#5C5850" }}
                  width={60}
                  tickFormatter={(val) => `Rp${val / 1000}k`}
                  axisLine={{ stroke: "#111111", strokeWidth: 1.5 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(17,17,17,0.06)" }}
                  contentStyle={{ border: "1.5px solid #111111", borderRadius: 8, fontWeight: 700 }}
                />
                <Bar
                  dataKey="amount"
                  fill="#1D4ED8"
                  stroke="#111111"
                  strokeWidth={1.5}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daftar Riwayat Transaksi */}
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted mb-3">
            Riwayat Transaksi Siklus Ini
          </p>

          {currentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[8px] border-[1.5px] border-dashed border-ink-primary/40 bg-surface-card p-8">
              <p className="text-xs font-bold text-ink-muted text-center">
                Tidak ada transaksi
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card shadow-brutal-md divide-y divide-divider">
              {currentTransactions.map((tx) => {
                const categoryMatch = progress.categories.find(c => c.id === tx.categoryId);
                const categoryName = categoryMatch?.name || "Tanpa Kategori";
                const tok = getColorToken(categoryMatch?.colorClass);
                const IconComp =
                  (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[
                    categoryMatch?.icon || "Tag"
                  ] ?? LucideIcons.Tag;

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => navigate(`/transaction/${tx.id}`)}
                    className="flex w-full items-center gap-3 p-3 text-left tactile-flat cursor-pointer"
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary",
                        tok.surfaceClass
                      )}
                    >
                      <IconComp size={16} strokeWidth={2.5} className={tok.inkClass} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-ink-primary truncate">
                        {tx.description || categoryName}
                      </p>
                      <p className="text-[11px] font-medium text-ink-muted truncate mt-0.5">
                        {format(parseLocalDate(tx.date), "dd MMM yyyy", { locale: idLocale })}
                        {tx.description && ` • ${categoryName}`}
                      </p>
                    </div>

                    <span className="font-mono text-sm font-bold text-sem-expense tabular-nums shrink-0">
                      - {formatIDR(tx.amount)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
