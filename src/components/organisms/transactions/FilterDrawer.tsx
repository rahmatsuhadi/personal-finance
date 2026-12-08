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
        className="fixed inset-0 z-40 bg-brutal-black/50"
        onClick={onClose}
      />
      {/* Drawer */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 max-h-[82vh] flex flex-col",
          "border-t-4 border-brutal-black bg-brutal-bg",
          "pb-[calc(var(--safe-bottom)+72px)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Handle */}
        <div className="flex justify-center py-3 shrink-0">
          <div className="h-1.5 w-12 bg-brutal-black" />
        </div>

        <div className="px-4 pb-4 overflow-y-auto">
          <div className="flex items-center justify-between border-b-2 border-brutal-black pb-2 mb-4">
            <p className="text-sm font-black uppercase tracking-wider">
              Filter Transaksi
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-black uppercase text-brutal-rose underline"
            >
              Reset
            </button>
          </div>

          {/* Type Filter */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider opacity-60">
              Tipe
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setTempType(opt.value);
                    if (opt.value === "transfer") setTempCategoryId("");
                  }}
                  className={cn(
                    "border-2 border-brutal-black px-2 py-2",
                    "text-[11px] font-bold uppercase tracking-wider brutal-press",
                    tempType === opt.value
                      ? "bg-brutal-black text-brutal-lime shadow-brutal-sm"
                      : "bg-brutal-white text-brutal-black shadow-brutal-sm"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Period Filter */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider opacity-60">
              Periode
            </p>
            <div className="grid grid-cols-2 gap-2">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTempPeriod(opt.value)}
                  className={cn(
                    "border-2 border-brutal-black px-3 py-2",
                    "text-xs font-bold uppercase tracking-wider brutal-press",
                    tempPeriod === opt.value
                      ? "bg-brutal-black text-brutal-lime shadow-brutal-sm"
                      : "bg-brutal-white text-brutal-black shadow-brutal-sm"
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
              <p className="mb-2 text-xs font-bold uppercase tracking-wider opacity-60">
                Dompet
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setTempWalletId("")}
                  className={cn(
                    "border-2 border-brutal-black px-2.5 py-1.5 text-[11px] font-bold uppercase brutal-press",
                    tempWalletId === ""
                      ? "bg-brutal-black text-brutal-lime shadow-brutal-sm"
                      : "bg-brutal-white text-brutal-black shadow-brutal-sm"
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
                      "border-2 border-brutal-black px-2.5 py-1.5 text-[11px] font-bold uppercase brutal-press",
                      tempWalletId === w.id
                        ? "bg-brutal-black text-brutal-lime shadow-brutal-sm"
                        : "bg-brutal-white text-brutal-black shadow-brutal-sm"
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
              <p className="mb-2 text-xs font-bold uppercase tracking-wider opacity-60">
                Kategori
              </p>
              <select
                aria-label="Filter kategori"
                value={tempCategoryId}
                onChange={(e) => setTempCategoryId(e.target.value)}
                className="w-full border-2 border-brutal-black bg-brutal-white px-3 py-2.5 text-xs font-bold shadow-brutal-sm outline-none"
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
