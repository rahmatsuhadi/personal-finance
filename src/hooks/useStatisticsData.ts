import { useState, useEffect } from "react";
import { liveQuery } from "dexie";
import { db, type Category, type Transaction } from "@/db/db";
import { addYears } from "date-fns";
import { type PieSlice } from "@/components/organisms";
import { useBillingCycle } from "@/hooks/useBillingCycle";
import {
  getCycleRangeForDate,
  getYearRangeForDate,
  shiftCycleDate,
} from "@/lib/dateCycle";

const CHART_COLORS = [
  "#c8f135", // lime
  "#00d4ff", // cyan
  "#ffd60a", // yellow
  "#ff4db8", // pink
  "#a855f7", // purple
  "#00c47a", // emerald
  "#ff4d4d", // rose
  "#ff8c00", // orange
  "#3b82f6", // blue
];

export type Period = "month" | "year";

function calcDeltaPercent(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function useStatisticsData(period: Period, offset = 0) {
  const { billingStartDay } = useBillingCycle();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [prevTransactions, setPrevTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const now = new Date();
  const currentRange =
    period === "month"
      ? getCycleRangeForDate(
          offset === 0 ? now : shiftCycleDate(now, offset, billingStartDay),
          billingStartDay
        )
      : getYearRangeForDate(offset === 0 ? now : addYears(now, offset));

  const prevRange =
    period === "month"
      ? getCycleRangeForDate(
          shiftCycleDate(currentRange.startDate, -1, billingStartDay),
          billingStartDay
        )
      : getYearRangeForDate(addYears(currentRange.startDate, -1));

  const fromDate = currentRange.startStr;
  const toDate = currentRange.endStr;
  const periodLabel = currentRange.label;
  const prevFromDate = prevRange.startStr;
  const prevToDate = prevRange.endStr;
  const prevPeriodLabel = prevRange.label;

  useEffect(() => {
    const sub = liveQuery(async () => {
      const [txs, prevTxs, cats] = await Promise.all([
        db.transactions.where("date").between(fromDate, toDate, true, true).toArray(),
        db.transactions.where("date").between(prevFromDate, prevToDate, true, true).toArray(),
        db.categories.toArray(),
      ]);
      return { txs, prevTxs, cats };
    }).subscribe({
      next: ({ txs, prevTxs, cats }) => {
        setTransactions(txs);
        setPrevTransactions(prevTxs);
        setCategories(cats);
      },
      error: () => {},
    });
    return () => sub.unsubscribe();
  }, [fromDate, toDate, prevFromDate, prevToDate]);

  // ── Aggregate Current & Previous ───────────────────────────────────────────
  const incomeTotal = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expenseTotal = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const netBalance = incomeTotal - expenseTotal;

  const prevIncomeTotal = prevTransactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const prevExpenseTotal = prevTransactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  const incomeDeltaPercent = calcDeltaPercent(incomeTotal, prevIncomeTotal);
  const expenseDeltaPercent = calcDeltaPercent(expenseTotal, prevExpenseTotal);

  // ── Expense by Category with Drill-down & MoM ─────────────────────────────
  const catNameById = new Map(categories.map((c) => [c.id, c.name]));

  const prevCatMap = new Map<string, number>();
  prevTransactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const key = t.categoryId ?? "__uncategorized__";
      prevCatMap.set(key, (prevCatMap.get(key) ?? 0) + t.amount);
    });

  const currCatMap = new Map<string, { value: number; txs: Transaction[] }>();
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const key = t.categoryId ?? "__uncategorized__";
      const entry = currCatMap.get(key) ?? { value: 0, txs: [] };
      entry.value += t.amount;
      entry.txs.push(t);
      currCatMap.set(key, entry);
    });

  const slices: PieSlice[] = Array.from(currCatMap.entries())
    .sort(([, a], [, b]) => b.value - a.value)
    .map(([categoryId, entry], i) => {
      const label =
        categoryId !== "__uncategorized__"
          ? catNameById.get(categoryId) ?? "Tanpa Kategori"
          : "Tanpa Kategori";
      const prevValue = prevCatMap.get(categoryId) ?? 0;
      const count = entry.txs.length;
      const sortedTxs = [...entry.txs].sort((a, b) => b.date.localeCompare(a.date));

      return {
        categoryId,
        label,
        value: entry.value,
        count,
        average: count > 0 ? Math.round(entry.value / count) : 0,
        prevValue,
        deltaPercent: calcDeltaPercent(entry.value, prevValue),
        color: CHART_COLORS[i % CHART_COLORS.length],
        percentage: expenseTotal > 0 ? (entry.value / expenseTotal) * 100 : 0,
        transactions: sortedTxs,
      };
    });

  return {
    transactions,
    fromDate,
    toDate,
    periodLabel,
    prevPeriodLabel,
    incomeTotal,
    expenseTotal,
    netBalance,
    prevIncomeTotal,
    prevExpenseTotal,
    incomeDeltaPercent,
    expenseDeltaPercent,
    slices,
  };
}
