import { db, type Budget, type Transaction, type Wallet } from "@/db/db";
import {
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  getDaysInMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type { DateRangeFilter, ExtractedEntities } from "./types";

export type CurrencyCode = "IDR" | "USD";

export interface CurrencyTotals {
  IDR: number;
  USD: number;
}

export function formatCurrency(amount: number, currency: CurrencyCode = "IDR"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyTotals(totals: CurrencyTotals): string {
  const parts: string[] = [];
  if (totals.IDR !== 0 || totals.USD === 0) {
    parts.push(formatCurrency(totals.IDR, "IDR"));
  }
  if (totals.USD !== 0) {
    parts.push(formatCurrency(totals.USD, "USD"));
  }
  return parts.join(" + ");
}

function getTxCurrency(
  tx: Transaction,
  walletCurrencyById: Map<string, CurrencyCode>
): CurrencyCode {
  const wid = tx.walletId ?? tx.fromWalletId ?? tx.toWalletId;
  if (wid && walletCurrencyById.has(wid)) {
    return walletCurrencyById.get(wid)!;
  }
  return "IDR";
}

function sumByCurrency(
  txs: Transaction[],
  walletCurrencyById: Map<string, CurrencyCode>
): CurrencyTotals {
  const totals: CurrencyTotals = { IDR: 0, USD: 0 };
  for (const t of txs) {
    const cur = getTxCurrency(t, walletCurrencyById);
    totals[cur] += t.amount;
  }
  return totals;
}

function getTxCategoryLabel(tx: Transaction, catNameById: Map<string, string>): string {
  if (tx.type === "transfer") return "Transfer";
  if (!tx.categoryId) return "Tanpa Kategori";
  return catNameById.get(tx.categoryId) ?? "Tanpa Kategori";
}

function getPreviousPeriodRange(
  dateRange: DateRangeFilter,
  now: Date
): { startDate: string; endDate: string; label: string } {
  const start = parseISO(dateRange.startDate);
  const end = parseISO(dateRange.endDate);

  if (dateRange.preset === "this_month" || dateRange.preset === "last_month" || dateRange.preset === "specific_month") {
    const prevMonth = subMonths(start, 1);
    return {
      startDate: format(startOfMonth(prevMonth), "yyyy-MM-dd"),
      endDate: format(endOfMonth(prevMonth), "yyyy-MM-dd"),
      label: format(prevMonth, "MMMM yyyy", { locale: idLocale }),
    };
  }

  if (dateRange.preset === "this_week" || dateRange.preset === "last_week") {
    const prevWeek = subWeeks(start, 1);
    const pStart = startOfWeek(prevWeek, { weekStartsOn: 1 });
    const pEnd = endOfWeek(prevWeek, { weekStartsOn: 1 });
    return {
      startDate: format(pStart, "yyyy-MM-dd"),
      endDate: format(pEnd, "yyyy-MM-dd"),
      label: `Minggu Sebelumnya`,
    };
  }

  // Untuk rentang N hari / hari ini / kemarin / tahun ini: durasi sama persis sebelumnya
  const spanDays = Math.max(1, differenceInCalendarDays(end, start) + 1);
  const pEnd = subDays(start, 1);
  const pStart = subDays(pEnd, spanDays - 1);
  void now;
  return {
    startDate: format(pStart, "yyyy-MM-dd"),
    endDate: format(pEnd, "yyyy-MM-dd"),
    label: `${format(pStart, "d MMM", { locale: idLocale })}–${format(pEnd, "d MMM", { locale: idLocale })}`,
  };
}

function getCycleDateBounds(
  cycle: Budget["cycle"],
  now: Date = new Date()
): { startDate: string; endDate: string; daysLeftInCycle: number; periodLabel: string } {
  let start: Date;
  let end: Date;
  let periodLabel: string;

  if (cycle === "weekly") {
    start = startOfWeek(now, { weekStartsOn: 1 });
    end = endOfWeek(now, { weekStartsOn: 1 });
    periodLabel = `Mingguan (${format(start, "d MMM", { locale: idLocale })}–${format(end, "d MMM", { locale: idLocale })})`;
  } else if (cycle === "yearly") {
    start = startOfYear(now);
    end = endOfYear(now);
    periodLabel = `Tahunan (${format(now, "yyyy")})`;
  } else {
    start = startOfMonth(now);
    end = endOfMonth(now);
    periodLabel = `Bulanan (${format(now, "MMMM yyyy", { locale: idLocale })})`;
  }

  const daysLeftInCycle = Math.max(1, differenceInCalendarDays(end, now) + 1);
  return {
    startDate: format(start, "yyyy-MM-dd"),
    endDate: format(end, "yyyy-MM-dd"),
    daysLeftInCycle,
    periodLabel,
  };
}

export interface BudgetStatusItem {
  budgetName: string;
  cycle: Budget["cycle"];
  periodLabel: string;
  categories: string[];
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usagePercentage: number;
  isOverBudget: boolean;
  daysLeftInCycle: number;
  safeDailyAllowance: number;
}

/**
 * Hitung status seluruh budget sesuai siklus aktualnya (weekly, monthly, yearly).
 */
export async function getBudgetStatuses(
  args: { category?: string; cycle?: Budget["cycle"] } = {},
  now: Date = new Date()
): Promise<{ period: string; budgets: BudgetStatusItem[] }> {
  const [budgets, categories] = await Promise.all([
    db.budgets.toArray(),
    db.categories.toArray(),
  ]);

  const categoryMap = new Map<string, string>(categories.map((c) => [c.id, c.name]));
  const filteredBudgets = budgets.filter((b) => {
    if (args.cycle && b.cycle !== args.cycle) return false;
    if (args.category) {
      const catNames = b.categoryIds.map((id) => categoryMap.get(id)).filter(Boolean) as string[];
      const target = args.category.toLowerCase();
      const matchesCat = catNames.some((c) => c.toLowerCase().includes(target));
      const matchesName = b.name.toLowerCase().includes(target);
      if (!matchesCat && !matchesName) return false;
    }
    return true;
  });

  if (filteredBudgets.length === 0) {
    return { period: format(now, "yyyy-MM"), budgets: [] };
  }

  // Ambil transaksi dalam rentang terluas dari budget yang aktif (hemat query Dexie)
  const boundsByCycle = new Map<
    Budget["cycle"],
    ReturnType<typeof getCycleDateBounds>
  >();
  let minStart = "9999-12-31";
  let maxEnd = "0000-01-01";

  for (const b of filteredBudgets) {
    if (!boundsByCycle.has(b.cycle)) {
      const bounds = getCycleDateBounds(b.cycle, now);
      boundsByCycle.set(b.cycle, bounds);
      if (bounds.startDate < minStart) minStart = bounds.startDate;
      if (bounds.endDate > maxEnd) maxEnd = bounds.endDate;
    }
  }

  const allExpenses = await db.transactions
    .where("date")
    .between(minStart, maxEnd, true, true)
    .filter((t) => t.type === "expense")
    .toArray();

  const results: BudgetStatusItem[] = filteredBudgets.map((b) => {
    const bounds = boundsByCycle.get(b.cycle)!;
    const catSet = new Set(b.categoryIds);
    const spent = allExpenses
      .filter(
        (t) =>
          t.date >= bounds.startDate &&
          t.date <= bounds.endDate &&
          t.categoryId &&
          catSet.has(t.categoryId)
      )
      .reduce((sum, t) => sum + t.amount, 0);

    const remaining = b.amount - spent;
    const usagePercentage = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 100;
    const safeDailyAllowance = remaining > 0 ? Math.floor(remaining / bounds.daysLeftInCycle) : 0;

    return {
      budgetName: b.name,
      cycle: b.cycle,
      periodLabel: bounds.periodLabel,
      categories: b.categoryIds.map((id) => categoryMap.get(id) ?? "Lainnya"),
      allocatedAmount: b.amount,
      spentAmount: spent,
      remainingAmount: remaining,
      usagePercentage,
      isOverBudget: remaining < 0,
      daysLeftInCycle: bounds.daysLeftInCycle,
      safeDailyAllowance,
    };
  });

  results.sort((a, b) => b.usagePercentage - a.usagePercentage);

  return {
    period: format(now, "yyyy-MM"),
    budgets: results,
  };
}

export interface WasteCategoryStat {
  category: string;
  amount: number;
  prevAmount: number;
  deltaPercent: number | null;
  sharePercent: number;
  txCount: number;
  avgTicket: number;
  currency: CurrencyCode;
}

export interface WasteAnalysisResult {
  dateRange: DateRangeFilter;
  prevLabel: string;
  totals: CurrencyTotals;
  prevTotals: CurrencyTotals;
  deltaPercentIDR: number | null;
  txCount: number;
  topCategories: WasteCategoryStat[];
  latteFactors: WasteCategoryStat[];
  topTransactions: Array<{
    date: string;
    description: string;
    amount: number;
    category: string;
    currency: CurrencyCode;
  }>;
  uncategorizedRatio: number;
}

/**
 * Analisis pemborosan: kategori terbesar, lonjakan vs periode lalu, bocor halus (latte factor), dan transaksi terbesar.
 */
export async function analyzeWaste(
  entities: ExtractedEntities,
  now: Date = new Date()
): Promise<WasteAnalysisResult> {
  const prevRange = getPreviousPeriodRange(entities.dateRange, now);

  const [currRaw, prevRaw, categories, wallets] = await Promise.all([
    db.transactions
      .where("date")
      .between(entities.dateRange.startDate, entities.dateRange.endDate, true, true)
      .filter((t) => t.type === "expense")
      .toArray(),
    db.transactions
      .where("date")
      .between(prevRange.startDate, prevRange.endDate, true, true)
      .filter((t) => t.type === "expense")
      .toArray(),
    db.categories.toArray(),
    db.wallets.toArray(),
  ]);

  const catNameById = new Map<string, string>(categories.map((c) => [c.id, c.name]));
  const walletCurrencyById = new Map<string, CurrencyCode>(
    wallets.map((w) => [w.id, w.currency])
  );

  const filterByScope = (txs: Transaction[]) =>
    txs.filter((t) => {
      if (entities.walletId && t.walletId !== entities.walletId) return false;
      if (entities.categoryId && t.categoryId !== entities.categoryId) return false;
      return true;
    });

  const currExpenses = filterByScope(currRaw);
  const prevExpenses = filterByScope(prevRaw);

  const totals = sumByCurrency(currExpenses, walletCurrencyById);
  const prevTotals = sumByCurrency(prevExpenses, walletCurrencyById);
  const deltaPercentIDR =
    prevTotals.IDR > 0 ? Math.round(((totals.IDR - prevTotals.IDR) / prevTotals.IDR) * 100) : null;

  // Agregasi per kategori + mata uang
  const currByCat = new Map<
    string,
    { category: string; currency: CurrencyCode; amount: number; count: number }
  >();
  let uncategorizedCount = 0;

  for (const t of currExpenses) {
    if (!t.categoryId) uncategorizedCount++;
    const cat = getTxCategoryLabel(t, catNameById);
    const cur = getTxCurrency(t, walletCurrencyById);
    const key = `${cur}::${cat}`;
    const existing = currByCat.get(key) ?? { category: cat, currency: cur, amount: 0, count: 0 };
    existing.amount += t.amount;
    existing.count += 1;
    currByCat.set(key, existing);
  }

  const prevByCat = new Map<string, number>();
  for (const t of prevExpenses) {
    const cat = getTxCategoryLabel(t, catNameById);
    const cur = getTxCurrency(t, walletCurrencyById);
    const key = `${cur}::${cat}`;
    prevByCat.set(key, (prevByCat.get(key) ?? 0) + t.amount);
  }

  const categoryStats: WasteCategoryStat[] = [...currByCat.entries()]
    .map(([key, item]) => {
      const prevAmount = prevByCat.get(key) ?? 0;
      const denom = totals[item.currency];
      return {
        category: item.category,
        amount: item.amount,
        prevAmount,
        deltaPercent:
          prevAmount > 0 ? Math.round(((item.amount - prevAmount) / prevAmount) * 100) : null,
        sharePercent: denom > 0 ? Math.round((item.amount / denom) * 100) : 0,
        txCount: item.count,
        avgTicket: item.count > 0 ? Math.round(item.amount / item.count) : 0,
        currency: item.currency,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Deteksi bocor halus (latte factor): transaksi sering (>= 4x) dengan rata-rata nominal kecil
  const latteFactors = categoryStats
    .filter((c) => {
      const smallThreshold = c.currency === "USD" ? 15 : 100_000;
      return c.txCount >= 4 && c.avgTicket > 0 && c.avgTicket <= smallThreshold;
    })
    .sort((a, b) => b.txCount - a.txCount)
    .slice(0, 3);

  const topTransactions = [...currExpenses]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map((t) => ({
      date: t.date,
      description: t.description,
      amount: t.amount,
      category: getTxCategoryLabel(t, catNameById),
      currency: getTxCurrency(t, walletCurrencyById),
    }));

  return {
    dateRange: entities.dateRange,
    prevLabel: prevRange.label,
    totals,
    prevTotals,
    deltaPercentIDR,
    txCount: currExpenses.length,
    topCategories: categoryStats.slice(0, 5),
    latteFactors,
    topTransactions,
    uncategorizedRatio: currExpenses.length > 0 ? uncategorizedCount / currExpenses.length : 0,
  };
}

export interface SummaryAnalysisResult {
  dateRange: DateRangeFilter;
  prevLabel: string;
  incomeTotals: CurrencyTotals;
  expenseTotals: CurrencyTotals;
  netTotals: CurrencyTotals;
  savingRateIDR: number | null;
  expenseDeltaIDR: number | null;
  incomeCount: number;
  expenseCount: number;
  transferCount: number;
  topCategories: Array<{ category: string; amount: number; currency: CurrencyCode; sharePercent: number }>;
  budgetAlerts: BudgetStatusItem[];
}

/**
 * Rangkuman lengkap pemasukan, pengeluaran, arus kas bersih, rasio tabungan, top kategori, dan peringatan budget.
 */
export async function analyzeSummary(
  entities: ExtractedEntities,
  now: Date = new Date()
): Promise<SummaryAnalysisResult> {
  const prevRange = getPreviousPeriodRange(entities.dateRange, now);

  const [currRaw, prevRaw, categories, wallets, budgetRes] = await Promise.all([
    db.transactions
      .where("date")
      .between(entities.dateRange.startDate, entities.dateRange.endDate, true, true)
      .toArray(),
    db.transactions
      .where("date")
      .between(prevRange.startDate, prevRange.endDate, true, true)
      .filter((t) => t.type === "expense")
      .toArray(),
    db.categories.toArray(),
    db.wallets.toArray(),
    getBudgetStatuses({}, now),
  ]);

  const catNameById = new Map<string, string>(categories.map((c) => [c.id, c.name]));
  const walletCurrencyById = new Map<string, CurrencyCode>(
    wallets.map((w) => [w.id, w.currency])
  );

  const filterWalletAndCat = (t: Transaction) => {
    if (entities.walletId) {
      const matchesWallet =
        t.walletId === entities.walletId ||
        t.fromWalletId === entities.walletId ||
        t.toWalletId === entities.walletId;
      if (!matchesWallet) return false;
    }
    if (entities.categoryId && t.categoryId !== entities.categoryId) return false;
    return true;
  };

  const currTxs = currRaw.filter(filterWalletAndCat);
  const prevExpenses = prevRaw.filter(filterWalletAndCat);

  const incomes = currTxs.filter((t) => t.type === "income");
  const expenses = currTxs.filter((t) => t.type === "expense");
  const transfers = currTxs.filter((t) => t.type === "transfer");

  const incomeTotals = sumByCurrency(incomes, walletCurrencyById);
  const expenseTotals = sumByCurrency(expenses, walletCurrencyById);
  const prevExpenseTotals = sumByCurrency(prevExpenses, walletCurrencyById);

  const netTotals: CurrencyTotals = {
    IDR: incomeTotals.IDR - expenseTotals.IDR,
    USD: incomeTotals.USD - expenseTotals.USD,
  };

  const savingRateIDR =
    incomeTotals.IDR > 0
      ? Math.round(((incomeTotals.IDR - expenseTotals.IDR) / incomeTotals.IDR) * 100)
      : null;

  const expenseDeltaIDR =
    prevExpenseTotals.IDR > 0
      ? Math.round(((expenseTotals.IDR - prevExpenseTotals.IDR) / prevExpenseTotals.IDR) * 100)
      : null;

  const catMap = new Map<string, { category: string; amount: number; currency: CurrencyCode }>();
  for (const t of expenses) {
    const cat = getTxCategoryLabel(t, catNameById);
    const cur = getTxCurrency(t, walletCurrencyById);
    const key = `${cur}::${cat}`;
    const item = catMap.get(key) ?? { category: cat, amount: 0, currency: cur };
    item.amount += t.amount;
    catMap.set(key, item);
  }

  const topCategories = [...catMap.values()]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map((item) => ({
      ...item,
      sharePercent:
        expenseTotals[item.currency] > 0
          ? Math.round((item.amount / expenseTotals[item.currency]) * 100)
          : 0,
    }));

  const budgetAlerts = budgetRes.budgets.filter((b) => b.usagePercentage >= 80);

  return {
    dateRange: entities.dateRange,
    prevLabel: prevRange.label,
    incomeTotals,
    expenseTotals,
    netTotals,
    savingRateIDR,
    expenseDeltaIDR,
    incomeCount: incomes.length,
    expenseCount: expenses.length,
    transferCount: transfers.length,
    topCategories,
    budgetAlerts,
  };
}

export interface ListedTransactionItem {
  id: string;
  date: string;
  type: Transaction["type"];
  description: string;
  amount: number;
  category: string;
  wallet: string;
  currency: CurrencyCode;
}

export interface ListTransactionsResult {
  totalMatches: number;
  totals: CurrencyTotals;
  items: ListedTransactionItem[];
}

/**
 * Ambil daftar transaksi terfilter berdasarkan periode, tipe, kategori, dompet, batas nominal, dan kata kunci.
 */
export async function listTransactions(
  entities: ExtractedEntities
): Promise<ListTransactionsResult> {
  const [rawTxs, categories, wallets] = await Promise.all([
    db.transactions
      .where("date")
      .between(entities.dateRange.startDate, entities.dateRange.endDate, true, true)
      .toArray(),
    db.categories.toArray(),
    db.wallets.toArray(),
  ]);

  const catNameById = new Map<string, string>(categories.map((c) => [c.id, c.name]));
  const walletById = new Map<string, Wallet>(wallets.map((w) => [w.id, w]));
  const walletCurrencyById = new Map<string, CurrencyCode>(
    wallets.map((w) => [w.id, w.currency])
  );

  const keyword = entities.searchKeyword?.toLowerCase();

  const filtered = rawTxs.filter((t) => {
    if (entities.txType && t.type !== entities.txType) return false;
    if (entities.categoryId && t.categoryId !== entities.categoryId) return false;
    if (entities.walletId) {
      const matchWallet =
        t.walletId === entities.walletId ||
        t.fromWalletId === entities.walletId ||
        t.toWalletId === entities.walletId;
      if (!matchWallet) return false;
    }
    if (entities.amountFilter?.min !== undefined && t.amount < entities.amountFilter.min) {
      return false;
    }
    if (entities.amountFilter?.max !== undefined && t.amount > entities.amountFilter.max) {
      return false;
    }
    if (keyword) {
      const inDesc = t.description.toLowerCase().includes(keyword);
      const inNotes = (t.notes ?? "").toLowerCase().includes(keyword);
      const inItems = (t.items ?? []).some((item) => item.name.toLowerCase().includes(keyword));
      if (!inDesc && !inNotes && !inItems) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (entities.sortBy === "amount_desc") return b.amount - a.amount;
    if (entities.sortBy === "amount_asc") return a.amount - b.amount;
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
  });

  const totals = sumByCurrency(filtered, walletCurrencyById);

  const items: ListedTransactionItem[] = filtered.slice(0, entities.limit).map((t) => {
    let walletLabel = "-";
    if (t.type === "transfer") {
      const fromW = t.fromWalletId ? walletById.get(t.fromWalletId)?.name : "?";
      const toW = t.toWalletId ? walletById.get(t.toWalletId)?.name : "?";
      walletLabel = `${fromW} → ${toW}`;
    } else if (t.walletId) {
      walletLabel = walletById.get(t.walletId)?.name ?? "-";
    }

    return {
      id: t.id,
      date: t.date,
      type: t.type,
      description: t.description,
      amount: t.amount,
      category: getTxCategoryLabel(t, catNameById),
      wallet: walletLabel,
      currency: getTxCurrency(t, walletCurrencyById),
    };
  });

  return {
    totalMatches: filtered.length,
    totals,
    items,
  };
}

export interface EstimateAnalysisResult {
  monthLabel: string;
  elapsedDays: number;
  daysInMonth: number;
  activeExpenseDays: number;
  monthSpentIDR: number;
  linearProjectedIDR: number;
  outlierAdjustedProjectedIDR: number | null;
  outlierDescriptions: string[];
  rolling30DailyAvgIDR: number;
  lowSampleWarning: boolean;
  walletRunway: Array<{
    currency: CurrencyCode;
    totalBalance: number;
    dailyBurnRate: number;
    runwayDays: number | null;
  }>;
  budgetAllowances: BudgetStatusItem[];
  targetEstimate?: {
    targetAmount: number;
    avgMonthlySurplusIDR: number;
    monthsAnalyzed: number;
    estimatedMonths: number | null;
    estimatedTargetLabel: string | null;
    required6Months: number;
    required12Months: number;
  };
}

/**
 * Estimasi & proyeksi deterministik:
 * 1) Proyeksi akhir bulan anti-outlier + benchmark rata-rata 30 hari
 * 2) Runway saldo dompet per mata uang
 * 3) Jatah aman harian budget aktif
 * 4) Estimasi waktu capai target tabungan (jika targetAmount tersedia)
 */
export async function analyzeEstimates(
  entities: ExtractedEntities,
  now: Date = new Date()
): Promise<EstimateAnalysisResult> {
  const monthStart = format(startOfMonth(now), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(now), "yyyy-MM-dd");
  const todayStr = format(now, "yyyy-MM-dd");
  const rolling30Start = format(subDays(now, 29), "yyyy-MM-dd");
  const threeMonthsStart = format(startOfMonth(subMonths(now, 3)), "yyyy-MM-dd");

  const earliestDate = threeMonthsStart < rolling30Start ? threeMonthsStart : rolling30Start;

  const [txs, wallets, budgetRes] = await Promise.all([
    db.transactions.where("date").between(earliestDate, monthEnd, true, true).toArray(),
    db.wallets.toArray(),
    getBudgetStatuses(
      entities.categoryName ? { category: entities.categoryName } : {},
      now
    ),
  ]);

  const activeWallets = wallets.filter((w) => !w.isArchived);
  const walletCurrencyById = new Map<string, CurrencyCode>(
    wallets.map((w) => [w.id, w.currency])
  );

  // 1. Proyeksi akhir bulan (fokus IDR sebagai mata uang utama, plus runway per currency)
  const monthExpensesAll = txs.filter(
    (t) =>
      t.type === "expense" &&
      t.date >= monthStart &&
      t.date <= todayStr &&
      (!entities.categoryId || t.categoryId === entities.categoryId) &&
      (!entities.walletId || t.walletId === entities.walletId)
  );
  const monthExpensesIDR = monthExpensesAll.filter(
    (t) => getTxCurrency(t, walletCurrencyById) === "IDR"
  );

  const elapsedDays = Math.max(1, now.getDate());
  const daysInMonth = getDaysInMonth(now);
  const activeExpenseDays = new Set(monthExpensesIDR.map((t) => t.date)).size;

  const monthSpentIDR = monthExpensesIDR.reduce((s, t) => s + t.amount, 0);
  const linearProjectedIDR = Math.round((monthSpentIDR / elapsedDays) * daysInMonth);

  // Deteksi outlier: transaksi tunggal > 40% total bulan berjalan (ketika minimal 2 transaksi)
  let outlierAdjustedProjectedIDR: number | null = null;
  const outlierDescriptions: string[] = [];
  if (monthExpensesIDR.length >= 2 && monthSpentIDR > 0) {
    const outliers = monthExpensesIDR.filter((t) => t.amount / monthSpentIDR > 0.4);
    if (outliers.length > 0) {
      const outlierSum = outliers.reduce((s, t) => s + t.amount, 0);
      const regularSum = monthSpentIDR - outlierSum;
      outlierAdjustedProjectedIDR = Math.round(
        outlierSum + (regularSum / elapsedDays) * daysInMonth
      );
      for (const o of outliers.slice(0, 2)) {
        outlierDescriptions.push(o.description);
      }
    }
  }

  // Rolling 30-day average
  const rolling30Expenses = txs.filter(
    (t) =>
      t.type === "expense" &&
      t.date >= rolling30Start &&
      t.date <= todayStr &&
      (!entities.categoryId || t.categoryId === entities.categoryId) &&
      (!entities.walletId || t.walletId === entities.walletId)
  );

  const rolling30ByCurrency = sumByCurrency(rolling30Expenses, walletCurrencyById);
  const rolling30DailyAvgIDR = Math.round(rolling30ByCurrency.IDR / 30);

  // 2. Runway saldo dompet per mata uang
  const balanceByCurrency: CurrencyTotals = { IDR: 0, USD: 0 };
  const targetWallets = entities.walletId
    ? activeWallets.filter((w) => w.id === entities.walletId)
    : activeWallets;

  for (const w of targetWallets) {
    balanceByCurrency[w.currency] += w.balance;
  }

  const walletRunway: EstimateAnalysisResult["walletRunway"] = (["IDR", "USD"] as CurrencyCode[])
    .filter((cur) => balanceByCurrency[cur] > 0 || rolling30ByCurrency[cur] > 0)
    .map((cur) => {
      const rollingDaily = rolling30ByCurrency[cur] / 30;
      const monthFallbackDaily =
        sumByCurrency(
          monthExpensesAll.filter((t) => getTxCurrency(t, walletCurrencyById) === cur),
          walletCurrencyById
        )[cur] / elapsedDays;
      const dailyBurnRate = rollingDaily > 0 ? rollingDaily : monthFallbackDaily;
      const runwayDays =
        dailyBurnRate > 0 ? Math.floor(balanceByCurrency[cur] / dailyBurnRate) : null;
      return {
        currency: cur,
        totalBalance: balanceByCurrency[cur],
        dailyBurnRate: Math.round(dailyBurnRate),
        runwayDays,
      };
    });

  // 3. Target tabungan estimator (jika targetAmount ada)
  let targetEstimate: EstimateAnalysisResult["targetEstimate"];
  if (entities.targetAmount && entities.targetAmount > 0) {
    const monthlyNetMap = new Map<string, { income: number; expense: number }>();
    for (const t of txs) {
      if (getTxCurrency(t, walletCurrencyById) !== "IDR") continue;
      if (t.type !== "income" && t.type !== "expense") continue;
      const ym = t.date.slice(0, 7);
      // Pakai bulan penuh sebelumnya jika sudah lewat, atau sertakan bulan berjalan bila hanya itu yang ada
      const entry = monthlyNetMap.get(ym) ?? { income: 0, expense: 0 };
      if (t.type === "income") entry.income += t.amount;
      else entry.expense += t.amount;
      monthlyNetMap.set(ym, entry);
    }

    const currentYm = format(now, "yyyy-MM");
    const completedMonths = [...monthlyNetMap.entries()]
      .filter(([ym]) => ym < currentYm)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 3);

    const sampleMonths =
      completedMonths.length > 0
        ? completedMonths
        : [...monthlyNetMap.entries()].slice(0, 1);

    const totalSurplus = sampleMonths.reduce(
      (sum, [, v]) => sum + (v.income - v.expense),
      0
    );
    const avgMonthlySurplusIDR =
      sampleMonths.length > 0 ? Math.round(totalSurplus / sampleMonths.length) : 0;

    const estimatedMonths =
      avgMonthlySurplusIDR > 0
        ? Math.ceil(entities.targetAmount / avgMonthlySurplusIDR)
        : null;

    const estimatedTargetLabel =
      estimatedMonths !== null
        ? format(addMonths(now, estimatedMonths), "MMMM yyyy", { locale: idLocale })
        : null;

    targetEstimate = {
      targetAmount: entities.targetAmount,
      avgMonthlySurplusIDR,
      monthsAnalyzed: sampleMonths.length,
      estimatedMonths,
      estimatedTargetLabel,
      required6Months: Math.ceil(entities.targetAmount / 6),
      required12Months: Math.ceil(entities.targetAmount / 12),
    };
  }

  return {
    monthLabel: format(now, "MMMM yyyy", { locale: idLocale }),
    elapsedDays,
    daysInMonth,
    activeExpenseDays,
    monthSpentIDR,
    linearProjectedIDR,
    outlierAdjustedProjectedIDR,
    outlierDescriptions,
    rolling30DailyAvgIDR,
    lowSampleWarning: elapsedDays < 5 || activeExpenseDays < 3,
    walletRunway,
    budgetAllowances: budgetRes.budgets,
    targetEstimate,
  };
}

export async function getWalletBalances(): Promise<{
  wallets: Wallet[];
  totalsByCurrency: CurrencyTotals;
}> {
  const allWallets = await db.wallets.toArray();
  const active = allWallets.filter((w) => !w.isArchived);
  const totalsByCurrency: CurrencyTotals = { IDR: 0, USD: 0 };
  for (const w of active) {
    totalsByCurrency[w.currency] += w.balance;
  }
  return { wallets: active, totalsByCurrency };
}
