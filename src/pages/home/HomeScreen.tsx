import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  SlidersHorizontal,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useWallets } from "@/hooks/useWallets";
import { useTransactions, type FilterType, type FilterPeriod } from "@/hooks/useTransactions";
import { useBudgetProgress } from "@/hooks/useBudgetProgress";
import { useCategories } from "@/hooks/useCategories";
import { useBillingCycle } from "@/hooks/useBillingCycle";

import { formatIDR } from "@/lib/utils";
import { type Transaction } from "@/db/db";

import {
  MetricCard,
  BudgetAlertBanner,
  TotalBalanceCard,
} from "@/components/molecules";
import {
  FilterDrawer,
  WalletHorizontalList,
  TransactionHistorySection,
} from "@/components/organisms";
import { MainPageTemplate } from "@/components/templates";

// ─── HomeScreen ───────────────────────────────────────────────────────────────

export function HomeScreen() {
  const { user } = useAuth();
  const { wallets, totalBalance, incomeTotal, expenseTotal } = useWallets();
  const { categories, categoryMap } = useCategories();
  const { billingStartDay } = useBillingCycle();
  const navigate = useNavigate();

  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>("month");
  const [filterWalletId, setFilterWalletId] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { grouped, filteredSummary } = useTransactions(filterType, filterPeriod, {
    searchQuery,
    walletId: filterWalletId,
    categoryId: filterCategoryId,
    billingStartDay,
  });
  const { progresses } = useBudgetProgress();

  const alertProgresses = progresses.filter(
    (p) => p.status === "warning" || p.status === "critical"
  );
  const firstName = user?.name?.split(" ")[0] ?? "Kamu";
  const hasExtraFilter =
    filterType !== "all" ||
    filterPeriod !== "month" ||
    Boolean(filterWalletId) ||
    Boolean(filterCategoryId);

  function handleTransactionClick(tx: Transaction) {
    navigate(`/transaction/${tx.id}`);
  }

  function handleClearFilters() {
    setFilterType("all");
    setFilterPeriod("month");
    setFilterWalletId("");
    setFilterCategoryId("");
    setSearchQuery("");
  }

  return (
    <MainPageTemplate
      title={firstName}
      headerSubtitle="Selamat Datang,"
      headerActions={
        <div className="flex items-center gap-2">
          {/* AI Chatbot button */}
          <button
            id="home-chatbot-btn"
            type="button"
            onClick={() => navigate("/ai-chat")}
            className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink-primary bg-ai-violet-surface px-3 py-1.5 text-xs font-bold text-ai-violet tactile-sm cursor-pointer"
            aria-label="Buka asisten AI"
          >
            <Sparkles size={14} strokeWidth={2.5} />
            <span>Luna</span>
          </button>

          {/* Filter button */}
          <button
            id="home-filter-btn"
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex h-9 w-9 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-sm cursor-pointer"
            aria-label="Buka filter transaksi"
          >
            <SlidersHorizontal size={16} strokeWidth={2.5} />
            {hasExtraFilter && (
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-[1.5px] border-ink-primary bg-sem-expense" />
            )}
          </button>
        </div>
      }
      topSection={<TotalBalanceCard balance={totalBalance} />}
    >
      {/* ── Metric Row ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 px-4 pt-3">
        <MetricCard
          label="Pemasukan"
          value={formatIDR(incomeTotal)}
          icon={TrendingUp}
          bgColor="bg-sem-income-surface text-sem-income"
        />
        <MetricCard
          label="Pengeluaran"
          value={formatIDR(expenseTotal)}
          icon={TrendingDown}
          bgColor="bg-sem-expense-surface text-sem-expense"
        />
      </div>

      {/* ── Budget Alerts ────────────────────────────────────────────────────── */}
      {alertProgresses.length > 0 && (
        <div className="flex flex-col gap-2 px-4 pt-3">
          {alertProgresses.map((p) => (
            <BudgetAlertBanner
              key={p.budget.id}
              budgetLabel={p.budget.name || p.categories[0]?.name || "Kustom"}
              status={p.status as "critical" | "warning"}
              percentage={p.percentage}
              onClick={() => navigate("/statistics")}
            />
          ))}
        </div>
      )}

      {/* ── Wallet Horizontal Scroll ─────────────────────────────────────────── */}
      <WalletHorizontalList wallets={wallets} />

      {/* ── Recent Transactions ──────────────────────────────────────────────── */}
      <TransactionHistorySection
        grouped={grouped}
        filterPeriod={filterPeriod}
        filterType={filterType}
        categoryMap={categoryMap}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filteredSummary={filteredSummary}
        hasExtraFilter={hasExtraFilter}
        onClearFilters={handleClearFilters}
        onTransactionClick={handleTransactionClick}
      />

      {/* ── Filter Drawer ────────────────────────────────────────────────────── */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentType={filterType}
        currentPeriod={filterPeriod}
        currentWalletId={filterWalletId}
        currentCategoryId={filterCategoryId}
        wallets={wallets}
        categories={categories}
        onApply={({ type, period, walletId, categoryId }) => {
          setFilterType(type);
          setFilterPeriod(period);
          setFilterWalletId(walletId);
          setFilterCategoryId(categoryId);
          setDrawerOpen(false);
        }}
      />
    </MainPageTemplate>
  );
}
