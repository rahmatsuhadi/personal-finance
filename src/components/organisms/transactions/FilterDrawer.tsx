import { useState, useEffect } from "react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { cn } from "@/lib/utils";
import type { Category, Wallet } from "@/db/db";
import type { FilterType, FilterPeriod } from "@/hooks/useTransactions";

// ─── Filter Drawer Organism ───────────────────────────────────────────────────

const TYPE_OPTIONS: { label: string; value: FilterType }[] = [
  { label: "Semua", value: "all" },
  { label: "Masuk", value: "income" },
  { label: "Keluar", value: "expense" },
  { label: "Transfer", value: "transfer" },
];

const PERIOD_OPTIONS: { label: string; value: FilterPeriod }[] = [
  { label: "Hari Ini", value: "day" },
  { label: "Minggu Ini", value: "week" },
  { label: "Bulan Ini", value: "month" },
  { label: "Tahun Ini", value: "year" },
  { label: "Semua Waktu", value: "all" },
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
  wallets?: Wallet[];
  categories?: Category[];
  onApply: (filters: FilterDrawerApplyPayload) => void;
}

export function FilterDrawer({
  open,
  onClose,
  currentType,
  currentPeriod,
  currentWalletId = "",
  currentCategoryId = "",
  wallets = [],
  categories = [],
  onApply,
}: FilterDrawerProps) {
  const [tempType, setTempType] = useState<FilterType>(currentType);
  const [tempPeriod, setTempPeriod] = useState<FilterPeriod>(currentPeriod);
  const [tempWalletId, setTempWalletId] = useState<string>(currentWalletId);
  const [tempCategoryId, setTempCategoryId] = useState<string>(currentCategoryId);

  // Sync temp state when drawer opens with fresh current props
  useEffect(() => {
    if (open) {
      setTempType(currentType);
      setTempPeriod(currentPeriod);
      setTempWalletId(currentWalletId);
      setTempCategoryId(currentCategoryId);
    }
  }, [open, currentType, currentPeriod, currentWalletId, currentCategoryId]);

  if (!open) return null;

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
        className="fixed inset-0 z-40 bg-ink-primary/50"
        onClick={onClose}
      />
      {/* Drawer */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-[430px] max-h-[82vh] flex flex-col",
          "rounded-t-[16px] border-t-2 sm:border-x-2 border-ink-primary bg-surface-canvas",
          "pb-[calc(var(--safe-bottom)+72px)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Handle */}
        <div className="flex justify-center py-3 shrink-0">
          <div className="h-1.5 w-12 rounded-full bg-ink-primary/30" />
        </div>

        <div className="px-4 pb-4 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-divider pb-2.5 mb-4">
            <p className="font-display text-sm font-bold text-ink-primary">
              Filter Transaksi
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-sem-expense underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Type Filter */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
              Tipe
            </p>
            <div className="grid grid-cols-4 gap-2">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setTempType(opt.value);
                    if (opt.value === "transfer") setTempCategoryId("");
                  }}
                  className={cn(
                    "rounded-full border-[1.5px] border-ink-primary px-2.5 py-1.5",
                    "text-[11px] font-bold tactile-sm cursor-pointer",
                    tempType === opt.value
                      ? "bg-brand-lime text-ink-primary"
                      : "bg-surface-card text-ink-primary"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Period Filter */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
              Periode
            </p>
            <div className="grid grid-cols-2 gap-2">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTempPeriod(opt.value)}
                  className={cn(
                    "rounded-full border-[1.5px] border-ink-primary px-2.5 py-1.5",
                    "text-[11px] font-bold tactile-sm cursor-pointer",
                    tempPeriod === opt.value
                      ? "bg-brand-lime text-ink-primary"
                      : "bg-surface-card text-ink-primary"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wallet Filter */}
          {wallets.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
                Dompet
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTempWalletId("")}
                  className={cn(
                    "rounded-full border-[1.5px] border-ink-primary px-2.5 py-1.5 text-[11px] font-bold tactile-sm cursor-pointer",
                    tempWalletId === ""
                      ? "bg-brand-lime text-ink-primary"
                      : "bg-surface-card text-ink-primary"
                  )}
                >
                  Semua
                </button>
                {wallets.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setTempWalletId(w.id)}
                    className={cn(
                      "rounded-full border-[1.5px] border-ink-primary px-2.5 py-1.5 text-[11px] font-bold tactile-sm cursor-pointer",
                      tempWalletId === w.id
                        ? "bg-brand-lime text-ink-primary"
                        : "bg-surface-card text-ink-primary"
                    )}
                  >
                    {w.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category Filter */}
          {visibleCategories.length > 0 && tempType !== "transfer" && (
            <div className="mb-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
                Kategori
              </p>
              <select
                aria-label="Filter kategori"
                value={tempCategoryId}
                onChange={(e) => setTempCategoryId(e.target.value)}
                className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card px-3 py-2.5 text-xs font-bold text-ink-primary shadow-brutal-sm outline-none"
              >
                <option value="">Semua Kategori</option>
                {visibleCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type === "income" ? "Masuk" : "Keluar"})
                  </option>
                ))}
              </select>
            </div>
          )}

          <BrutalButton
            variant="primary"
            size="md"
            fullWidth
            onClick={() =>
              onApply({
                type: tempType,
                period: tempPeriod,
                walletId: tempWalletId,
                categoryId: tempType === "transfer" ? "" : tempCategoryId,
              })
            }
          >
            Terapkan Filter
          </BrutalButton>
        </div>
      </div>
    </>
  );
}
