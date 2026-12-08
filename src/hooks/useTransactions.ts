import { useState, useEffect, useCallback, useMemo } from "react";
import { liveQuery } from "dexie";
import { db, type Transaction } from "@/db/db";
import { transactionRepository } from "@/repositories/transactionRepository";
import { getCycleRangeForDate } from "@/lib/dateCycle";
import {
  format,
  subDays,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";

export type FilterType = "all" | "income" | "expense" | "transfer";
export type FilterPeriod = "day" | "week" | "month" | "year" | "all";

export interface TransactionFilterOptions {
  searchQuery?: string;
  categoryId?: string;
  walletId?: string;
  billingStartDay?: number;
}

// ─── Date label helper ────────────────────────────────────────────────────────

export function getDateLabel(dateStr: string): string {
  const today = format(new Date(), "yyyy-MM-dd");
  const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");
  if (dateStr === today) return "Hari Ini";
  if (dateStr === yesterday) return "Kemarin";
  const [y, m, d] = dateStr.split("-").map(Number);
  return format(new Date(y, m - 1, d), "d MMMM yyyy", { locale: idLocale });
}

export function groupTransactionsByDate(
  transactions: Transaction[]
): { label: string; date: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    if (!map.has(tx.date)) map.set(tx.date, []);
    map.get(tx.date)!.push(tx);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, items]) => ({ label: getDateLabel(date), date, items }));
}

// ─── useTransactions Hook ─────────────────────────────────────────────────────

export function useTransactions(
  filterType: FilterType = "all",
  filterPeriod: FilterPeriod = "month",
  options: TransactionFilterOptions = {}
) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const {
    searchQuery = "",
    categoryId = "",
    walletId = "",
    billingStartDay = 1,
  } = options;

  useEffect(() => {
    const sub = liveQuery(async () => {
      const today = new Date();
      let results: Transaction[];

      if (filterPeriod === "all") {
        results = await db.transactions.toArray();
      } else {
        let fromDate: string;
        let toDate: string;

        switch (filterPeriod) {
          case "day":
            fromDate = format(today, "yyyy-MM-dd");
            toDate = fromDate;
            break;
          case "week":
            fromDate = format(startOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
            toDate = format(endOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
            break;
          case "year":
            fromDate = format(startOfYear(today), "yyyy-MM-dd");
            toDate = format(endOfYear(today), "yyyy-MM-dd");
            break;
          case "month":
          default: {
            const cycle = getCycleRangeForDate(today, billingStartDay);
            fromDate = cycle.startStr;
            toDate = cycle.endStr;
            break;
          }
        }

        results = await db.transactions
          .where("date")
          .between(fromDate, toDate, true, true)
          .toArray();
      }

      const trimmedQuery = searchQuery.trim().toLowerCase();
      let catNameById: Map<string, string> | null = null;
      if (trimmedQuery) {
        const cats = await db.categories.toArray();
        catNameById = new Map(cats.map((c) => [c.id, c.name.toLowerCase()]));
      }

      const filtered = results.filter((t) => {
        if (filterType !== "all" && t.type !== filterType) return false;
        if (
          walletId &&
          t.walletId !== walletId &&
          t.fromWalletId !== walletId &&
          t.toWalletId !== walletId
        ) {
          return false;
        }
        if (categoryId && t.categoryId !== categoryId) return false;
        if (trimmedQuery) {
          const catName =
            t.type === "transfer"
              ? "transfer"
              : (t.categoryId ? catNameById?.get(t.categoryId) : "") ?? "";
          const itemsText = (t.items ?? []).map((i) => i.name.toLowerCase()).join(" ");
          const haystack = `${t.description.toLowerCase()} ${(t.notes ?? "").toLowerCase()} ${catName} ${itemsText}`;
          if (!haystack.includes(trimmedQuery)) return false;
        }
        return true;
      });

      return filtered.sort(
        (a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt
      );
    }).subscribe({
      next: (data) => setTransactions(data),
      error: (e) => console.error("[useTransactions]", e),
    });

    return () => sub.unsubscribe();
  }, [filterType, filterPeriod, searchQuery, categoryId, walletId, billingStartDay]);

  const grouped = useMemo(() => groupTransactionsByDate(transactions), [transactions]);

  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of transactions) {
      if (tx.type === "income") income += tx.amount;
      else if (tx.type === "expense") expense += tx.amount;
    }
    return {
      count: transactions.length,
      income,
      expense,
    };
  }, [transactions]);

  const addTransaction = useCallback(async (tx: Omit<Transaction, "id" | "updatedAt">) => {
    return transactionRepository.add(tx);
  }, []);

  const updateTransaction = useCallback(
    async (id: string, newData: Omit<Transaction, "id" | "updatedAt">) => {
      await transactionRepository.update(id, newData);
    },
    []
  );

  const removeTransaction = useCallback(async (id: string) => {
    await transactionRepository.remove(id);
  }, []);

  return {
    transactions,
    grouped,
    filteredSummary,
    addTransaction,
    updateTransaction,
    removeTransaction,
  };
}

// ─── useAllTransactions (untuk stats/calendar) ────────────────────────────────

export function useAllTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const sub = liveQuery(() =>
      db.transactions.toArray().then((txs) => txs.sort((a, b) => b.date.localeCompare(a.date)))
    ).subscribe({
      next: (data) => setTransactions(data),
      error: (e) => console.error("[useAllTransactions]", e),
    });
    return () => sub.unsubscribe();
  }, []);

  return { transactions };
}
