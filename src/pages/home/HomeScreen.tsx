import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useWallets } from "@/hooks/useWallets";
import {
  useTransactions,
  type FilterType,
  type FilterPeriod,
} from "@/hooks/useTransactions";
import { useBudgetProgress } from "@/hooks/useBudgetProgress";
import { useCategories } from "@/hooks/useCategories";
import { useBillingCycle } from "@/hooks/useBillingCycle";
import { useHideBalance } from "@/hooks/useHideBalance";

import { getCycleRangeForDate } from "@/lib/dateCycle";
import { type Transaction } from "@/db/db";

import { BrandLogo } from "@/components/atoms";
import { BudgetAlertBanner, TotalBalanceCard } from "@/components/molecules";
import {
  FilterDrawer,
  WalletHorizontalList,
  TransactionHistorySection,
} from "@/components/organisms";
import { MainPageTemplate } from "@/components/templates";

// ─── HomeScreen ───────────────────────────────────────────────────────────────

export function HomeScreen() {
  const { user } = useAuth();
  const { wallets, totalBalance } = useWallets();
  const { categories, categoryMap } = useCategories();
  const { billingStartDay } = useBillingCycle();
  const { hideBalance, toggleHideBalance } = useHideBalance();
  const navigate = useNavigate();

  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>("month");
  const [filterWalletId, setFilterWalletId] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Active billing cycle cashflow for Hero card (independent of ledger filters)
  const cycleTx = useTransactions("all", "month", { billingStartDay });
  const cycleLabel = getCycleRangeForDate(new Date(), billingStartDay).label;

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
      headerContent={
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandLogo size="md" />
            <h1 className="font-display text-[18px] font-bold leading-tight tracking-tight text-ink-primary truncate">
              Hai, {firstName}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Luna Assistant Button */}
            <button
              id="home-chatbot-btn"
              type="button"
              onClick={() => navigate("/ai-chat")}
              className="inline-flex h-9 items-center gap-2 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card px-3 text-xs font-bold text-ink-primary tactile-md cursor-pointer"
              aria-label="Buka asisten Luna"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full border border-ink-primary bg-brand-lime"
                aria-hidden="true"
              />
              <span>Luna</span>
            </button>

            {/* Filter Button */}
            <button
              id="home-filter-btn"
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat cursor-pointer"
              aria-label="Buka filter transaksi"
            >
              <SlidersHorizontal size={16} strokeWidth={2} />
              {hasExtraFilter && (
                <span
                  className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-[1.5px] border-ink-primary bg-sem-expense"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>
      }
      topSection={
        <TotalBalanceCard
          balance={totalBalance}
          cycleIncome={cycleTx.filteredSummary.income}
          cycleExpense={cycleTx.filteredSummary.expense}
          cycleLabel={cycleLabel}
          hideBalance={hideBalance}
          onToggleHideBalance={toggleHideBalance}
        />
      }
    >
      {/* ── Budget Alerts ────────────────────────────────────────────────────── */}
      {alertProgresses.length > 0 && (
        <div className="flex flex-col gap-2 px-4 pt-3">
          {alertProgresses.map((p) => (
            <BudgetAlertBanner
              key={p.budget.id}
              budgetLabel={p.budget.name || p.categories[0]?.name || "Kustom"}
              status={p.status as "critical" | "warning"}
              percentage={p.percentage}
              remaining={p.remaining}
              onClick={() => navigate(`/budgets/${p.budget.id}`)}
            />
          ))}
        </div>
      )}

      {/* ── Wallet Bento Grid / Scroll ───────────────────────────────────────── */}
      <WalletHorizontalList
        wallets={wallets}
        selectedWalletId={filterWalletId}
        onSelectWallet={(id) =>
          setFilterWalletId((cur) => (cur === id ? "" : id))
        }
        hideBalance={hideBalance}
        onManageWallets={() => navigate("/settings")}
      />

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
        searchQuery={searchQuery}
        billingStartDay={billingStartDay}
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
