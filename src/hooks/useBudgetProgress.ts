import { useState, useEffect } from "react";
import { liveQuery } from "dexie";
import { db, type Budget, type Category } from "@/db/db";
import { useBillingCycle } from "@/hooks/useBillingCycle";
import { getCycleRangeForDate } from "@/lib/dateCycle";
import {
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
  differenceInCalendarDays,
  format,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";

export interface BudgetProgress {
  budget: Budget;
  categories: Category[];
  spent: number;
  percentage: number;
  remaining: number;
  remainingDays: number;
  safeDailyLimit: number;
  periodLabel: string;
  status: "safe" | "warning" | "critical";
}

export function useBudgetProgress() {
  const [progresses, setProgresses] = useState<BudgetProgress[]>([]);
  const { billingStartDay } = useBillingCycle();

  useEffect(() => {
    const sub = liveQuery(async () => {
      const budgets = await db.budgets.toArray();
      const results: BudgetProgress[] = [];

      for (const budget of budgets) {
        const catIds = budget.categoryIds || [];
        if (catIds.length === 0) continue;

        const categories = await db.categories.where("id").anyOf(catIds).toArray();
        if (categories.length === 0) continue;

        const now = new Date();
        let startDate: Date;
        let endDate: Date;
        let startStr: string;
        let endStr: string;
        let periodLabel: string;

        switch (budget.cycle) {
          case "weekly":
            startDate = startOfWeek(now, { weekStartsOn: 1 });
            endDate = endOfWeek(now, { weekStartsOn: 1 });
            startStr = format(startDate, "yyyy-MM-dd");
            endStr = format(endDate, "yyyy-MM-dd");
            periodLabel = `${format(startDate, "d MMM", { locale: idLocale })} – ${format(
              endDate,
              "d MMM",
              { locale: idLocale }
            )}`;
            break;
          case "yearly":
            startDate = startOfYear(now);
            endDate = endOfYear(now);
            startStr = format(startDate, "yyyy-MM-dd");
            endStr = format(endDate, "yyyy-MM-dd");
            periodLabel = format(now, "yyyy");
            break;
          case "monthly":
          default: {
            const cycle = getCycleRangeForDate(now, billingStartDay);
            startDate = cycle.startDate;
            endDate = cycle.endDate;
            startStr = cycle.startStr;
            endStr = cycle.endStr;
            periodLabel = cycle.label;
            break;
          }
        }

        // Fetch transactions for these category IDs
        const txs = await db.transactions
          .where("categoryId")
          .anyOf(catIds)
          .toArray();

        // Filter by local YYYY-MM-DD range and expense type
        const cycleTxs = txs.filter(
          (tx) => tx.date >= startStr && tx.date <= endStr && tx.type === "expense"
        );

        const spent = cycleTxs.reduce((sum, tx) => sum + tx.amount, 0);
        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 100;
        const remaining = Math.max(0, budget.amount - spent);
        const remainingDays = Math.max(1, differenceInCalendarDays(endDate, now) + 1);
        const safeDailyLimit = remaining / remainingDays;

        let status: "safe" | "warning" | "critical" = "safe";
        if (percentage >= 90) status = "critical";
        else if (percentage >= 70) status = "warning";

        results.push({
          budget,
          categories,
          spent,
          percentage,
          remaining,
          remainingDays,
          safeDailyLimit,
          periodLabel,
          status,
        });
      }

      // Sort: critical first, then warning, then highest percentage
      results.sort((a, b) => b.percentage - a.percentage);

      return results;
    }).subscribe({
      next: (data) => setProgresses(data),
      error: () => {},
    });

    return () => sub.unsubscribe();
  }, [billingStartDay]);

  return { progresses };
}
