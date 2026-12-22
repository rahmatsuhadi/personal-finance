import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { getColorToken } from "@/lib/colorMap";
import { cn } from "@/lib/utils";
import type { Category, Wallet } from "@/db/db";
import {
  useTransactions,
  type FilterType,
  type FilterPeriod,
} from "@/hooks/useTransactions";

// ─── Filter Drawer Organism ───────────────────────────────────────────────────

const TYPE_OPTIONS: { label: string; value: FilterType }[] = [
  { label: "Semua", value: "all" },
  { label: "Masuk", value: "income" },
  { label: "Keluar", value: "expense" },
  { label: "Transfer", value: "transfer" },
];

const PERIOD_OPTIONS: { label: string; value: FilterPeriod; spanClass: string }[] = [
  { label: "Hari ini", value: "day", spanClass: "col-span-2" },
  { label: "Minggu ini", value: "week", spanClass: "col-span-2" },
  { label: "Bulan ini", value: "month", spanClass: "col-span-2" },
  { label: "Tahun ini", value: "year", spanClass: "col-span-3" },
  { label: "Semua waktu", value: "all", spanClass: "col-span-3" },
];

export interface FilterDrawerApplyPayload {
  type: FilterType;
  period: FilterPeriod;
  walletId: string;
  categoryId: string;
}

export interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  currentType: FilterType;
  currentPeriod: FilterPeriod;
  currentWalletId?: string;
  currentCategoryId?: string;
  searchQuery?: string;
  billingStartDay?: number;
  wallets?: Wallet[];
  categories?: Category[];
  onApply: (filters: FilterDrawerApplyPayload) => void;
}

interface FilterDrawerSheetProps {
  onClose: () => void;
  initialType: FilterType;
  initialPeriod: FilterPeriod;
  initialWalletId: string;
  initialCategoryId: string;
  searchQuery: string;
  billingStartDay: number;
  wallets: Wallet[];
  categories: Category[];
  onApply: (filters: FilterDrawerApplyPayload) => void;
}

function FilterDrawerSheet({
  onClose,
  initialType,
  initialPeriod,
  initialWalletId,
  initialCategoryId,
  searchQuery,
  billingStartDay,
  wallets,
  categories,
  onApply,
}: FilterDrawerSheetProps) {
  const [tempType, setTempType] = useState<FilterType>(initialType);
  const [tempPeriod, setTempPeriod] = useState<FilterPeriod>(initialPeriod);
  const [tempWalletId, setTempWalletId] = useState<string>(initialWalletId);
  const [tempCategoryId, setTempCategoryId] = useState<string>(initialCategoryId);

  const effectiveCategoryId = tempType === "transfer" ? "" : tempCategoryId;

  const { filteredSummary } = useTransactions(tempType, tempPeriod, {
    searchQuery,
    walletId: tempWalletId,
    categoryId: effectiveCategoryId,
    billingStartDay,
  });

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const visibleCategories =
    tempType === "income" || tempType === "expense"
      ? categories.filter((c) => c.type === tempType)
      : categories;

  function handleReset() {
    setTempType("all");
    setTempPeriod("month");
    setTempWalletId("");
    setTempCategoryId("");
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-[60] bg-ink-primary/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter transaksi"
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[70] mx-auto flex w-full max-w-[430px] max-h-[85vh] flex-col",
          "rounded-t-[16px] border-t-2 border-x-2 border-ink-primary bg-surface-card",
          "pb-[calc(var(--safe-bottom)+16px)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Drag Handle */}
        <div className="flex shrink-0 justify-center pt-2.5 pb-1">
          <div className="h-1 w-10 rounded-full bg-divider" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-divider px-4 py-3 shrink-0">
          <h2 className="font-display text-[18px] font-bold text-ink-primary">
            Filter transaksi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup filter"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat cursor-pointer"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-4 pt-4 pb-2">
          {/* Type Filter — Deep Forest segmented switch */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-semibold text-ink-muted">
              Tipe transaksi
            </p>
            <div className="grid grid-cols-4 divide-x divide-divider overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card">
              {TYPE_OPTIONS.map((opt) => {
                const active = tempType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setTempType(opt.value);
                      if (opt.value === "transfer") {
                        setTempCategoryId("");
                      }
                    }}
                    aria-pressed={active}
                    className={cn(
                      "px-2 py-2.5 text-xs transition-colors cursor-pointer",
                      active
                        ? "bg-surface-hero font-bold text-surface-card"
                        : "bg-surface-card font-medium text-ink-muted hover:bg-surface-subtle"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Period Filter */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-semibold text-ink-muted">
              Periode
            </p>
            <div className="grid grid-cols-6 gap-2">
              {PERIOD_OPTIONS.map((opt) => {
                const active = tempPeriod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTempPeriod(opt.value)}
                    aria-pressed={active}
                    className={cn(
                      opt.spanClass,
                      "rounded-[8px] px-2.5 py-2 text-xs transition-colors cursor-pointer",
                      active
                        ? "border-[1.5px] border-ink-primary bg-surface-sand font-bold text-ink-primary"
                        : "border border-ink-primary bg-surface-card font-medium text-ink-muted hover:bg-surface-subtle"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wallet Filter */}
          {wallets.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-ink-muted">
                Dompet
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTempWalletId("")}
                  aria-pressed={tempWalletId === ""}
                  className={cn(
                    "rounded-[8px] px-3 py-1.5 text-xs transition-colors cursor-pointer",
                    tempWalletId === ""
                      ? "border-[1.5px] border-ink-primary bg-surface-sand font-bold text-ink-primary"
                      : "border border-ink-primary bg-surface-card font-medium text-ink-muted hover:bg-surface-subtle"
                  )}
                >
                  Semua
                </button>
                {wallets.map((w) => {
                  const active = tempWalletId === w.id;
                  const token = getColorToken(w.colorClass);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setTempWalletId(w.id)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs transition-colors cursor-pointer",
                        active
                          ? "border-[1.5px] border-ink-primary bg-surface-sand font-bold text-ink-primary"
                          : "border border-ink-primary bg-surface-card font-medium text-ink-muted hover:bg-surface-subtle"
                      )}
                    >
                      <span
                        className="h-3 w-1 shrink-0 rounded-[1px]"
                        style={{ backgroundColor: token.accentHex }}
                        aria-hidden="true"
                      />
                      <span>{w.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Category Filter */}
          {visibleCategories.length > 0 && tempType !== "transfer" && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-ink-muted">
                Kategori
              </p>
              <select
                aria-label="Filter kategori"
                value={effectiveCategoryId}
                onChange={(e) => setTempCategoryId(e.target.value)}
                className="w-full rounded-[8px] border border-ink-primary bg-surface-card px-3 py-2.5 text-xs font-semibold text-ink-primary focus:border-[1.5px] outline-none"
              >
                <option value="">Semua kategori</option>
                {visibleCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type === "income" ? "masuk" : "keluar"})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Live Match Count */}
          <div className="flex items-center justify-between rounded-[8px] border border-ink-primary bg-surface-card px-3 py-2.5">
            <span className="text-xs font-medium text-ink-muted">
              Hasil cocok
            </span>
            <span className="font-mono text-xs font-bold text-ink-primary tabular-nums">
              {filteredSummary.count} transaksi
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 items-center gap-2.5 border-t border-divider px-4 pt-3">
          <BrutalButton
            variant="secondary"
            size="md"
            onClick={handleReset}
            className="shrink-0 px-5"
          >
            Reset
          </BrutalButton>
          <BrutalButton
            variant="primary"
            size="md"
            fullWidth
            onClick={() =>
              onApply({
                type: tempType,
                period: tempPeriod,
                walletId: tempWalletId,
                categoryId: effectiveCategoryId,
              })
            }
          >
            Terapkan filter
          </BrutalButton>
        </div>
      </div>
    </>
  );
}

export function FilterDrawer({
  open,
  onClose,
  currentType,
  currentPeriod,
  currentWalletId = "",
  currentCategoryId = "",
  searchQuery = "",
  billingStartDay = 1,
  wallets = [],
  categories = [],
  onApply,
}: FilterDrawerProps) {
  if (!open) return null;

  return (
    <FilterDrawerSheet
      onClose={onClose}
      initialType={currentType}
      initialPeriod={currentPeriod}
      initialWalletId={currentWalletId}
      initialCategoryId={currentCategoryId}
      searchQuery={searchQuery}
      billingStartDay={billingStartDay}
      wallets={wallets}
      categories={categories}
      onApply={onApply}
    />
  );
}
