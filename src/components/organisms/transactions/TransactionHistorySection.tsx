import { Search, X } from "lucide-react";
import { type Category, type Transaction } from "@/db/db";
import { type FilterPeriod, type FilterType } from "@/hooks/useTransactions";
import { TransactionGroup } from "@/components/molecules";
import { EmptyState } from "@/components/atoms";
import { formatIDR } from "@/lib/utils";

export interface TransactionHistorySectionProps {
  grouped: Array<{ date: string; label: string; items: Transaction[] }>;
  filterPeriod: FilterPeriod;
  filterType: FilterType;
  categoryMap?: Map<string, Category>;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  filteredSummary?: { count: number; income: number; expense: number };
  hasExtraFilter?: boolean;
  onClearFilters?: () => void;
  onTransactionClick: (tx: Transaction) => void;
}

const PERIOD_LABELS: Record<FilterPeriod, string> = {
  day: "Hari Ini",
  week: "Minggu Ini",
  month: "Siklus Ini",
  year: "Tahun Ini",
  all: "Semua Waktu",
};

const TYPE_LABELS: Record<FilterType, string> = {
  all: "Semua",
  income: "Pemasukan",
  expense: "Pengeluaran",
  transfer: "Transfer",
};

export function TransactionHistorySection({
  grouped,
  filterPeriod,
  filterType,
  categoryMap,
  searchQuery = "",
  onSearchChange,
  filteredSummary,
  hasExtraFilter = false,
  onClearFilters,
  onTransactionClick,
}: TransactionHistorySectionProps) {
  const showSummaryStrip =
    Boolean(filteredSummary) && (searchQuery.trim().length > 0 || hasExtraFilter);

  return (
    <div className="flex flex-col flex-1">
      <div className="sticky top-0 z-10 flex flex-col gap-2.5 bg-surface-canvas px-4 pt-4 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
            Riwayat Transaksi
          </span>
          <span className="text-[11px] font-semibold text-ink-muted">
            {PERIOD_LABELS[filterPeriod]} · {TYPE_LABELS[filterType]}
          </span>
        </div>

        {onSearchChange && (
          <div className="relative flex items-center">
            <Search
              size={14}
              strokeWidth={2.5}
              className="absolute left-3 text-ink-muted pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari transaksi... (cth. bensin, kopi)"
              className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card pl-9 pr-8 py-2 text-xs font-medium text-ink-primary placeholder:text-ink-muted/60 shadow-brutal-sm outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 p-0.5 text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>
        )}

        {showSummaryStrip && filteredSummary && (
          <div className="flex items-center justify-between gap-2 rounded-[8px] border-[1.5px] border-ink-primary bg-sem-warning-surface px-3 py-2 text-[11px] font-bold text-ink-primary shadow-brutal-sm">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="tabular-nums">{filteredSummary.count} transaksi</span>
              {filteredSummary.income > 0 && (
                <span className="text-sem-income tabular-nums">
                  +{formatIDR(filteredSummary.income)}
                </span>
              )}
              {filteredSummary.expense > 0 && (
                <span className="text-sem-expense tabular-nums">
                  -{formatIDR(filteredSummary.expense)}
                </span>
              )}
            </div>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="underline shrink-0 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {grouped.length === 0 ? (
        <div className="px-4 flex-1 flex flex-col">
          <EmptyState
            title={showSummaryStrip ? "Tidak Ada Hasil" : "Belum Ada Transaksi"}
            description={
              showSummaryStrip
                ? "Coba ubah kata kunci pencarian atau filter periode/kategori."
                : "Tekan tombol + untuk menambah transaksi baru."
            }
            bgColor="bg-sem-warning-surface"
            className="flex-1"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4 px-4 pb-4">
          {grouped.map((group) => (
            <TransactionGroup
              key={group.date}
              label={group.label}
              items={group.items}
              categoryMap={categoryMap}
              onItemClick={onTransactionClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}
