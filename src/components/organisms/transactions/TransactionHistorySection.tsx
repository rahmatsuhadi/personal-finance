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
  day: "Hari ini",
  week: "Minggu ini",
  month: "Siklus ini",
  year: "Tahun ini",
  all: "Semua waktu",
};

const TYPE_LABELS: Record<FilterType, string> = {
  all: "semua",
  income: "pemasukan",
  expense: "pengeluaran",
  transfer: "transfer",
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
    <section className="flex flex-1 flex-col" aria-label="Mutasi terbaru">
      <div className="sticky top-0 z-10 flex flex-col gap-2.5 bg-surface-canvas px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[14px] font-bold text-ink-primary">
            Mutasi terbaru
          </h2>
          <span className="text-[11px] font-medium text-ink-muted truncate">
            {PERIOD_LABELS[filterPeriod]}, {TYPE_LABELS[filterType]}
          </span>
        </div>

        {onSearchChange && (
          <div className="relative flex items-center">
            <Search
              size={14}
              strokeWidth={2}
              className="pointer-events-none absolute left-3 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari transaksi atau kategori"
              className="w-full rounded-[8px] border border-ink-primary bg-surface-card pl-9 pr-8 py-2 text-xs font-medium text-ink-primary placeholder:text-ink-muted/70 focus:border-[1.5px] outline-none"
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
          <div className="flex items-center justify-between gap-2 rounded-[8px] border border-ink-primary bg-surface-sand px-3 py-2 text-[11px] font-semibold text-ink-primary">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
              <span className="font-mono font-bold tabular-nums">
                {filteredSummary.count} transaksi
              </span>
              {filteredSummary.income > 0 && (
                <span className="rounded-[4px] border border-ink-primary/30 bg-surface-card px-1.5 py-0.5 font-mono text-[11px] font-bold text-sem-income tabular-nums">
                  +{formatIDR(filteredSummary.income)}
                </span>
              )}
              {filteredSummary.expense > 0 && (
                <span className="rounded-[4px] border border-ink-primary/30 bg-surface-card px-1.5 py-0.5 font-mono text-[11px] font-bold text-sem-expense tabular-nums">
                  -{formatIDR(filteredSummary.expense)}
                </span>
              )}
            </div>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="shrink-0 font-bold text-ink-primary underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {grouped.length === 0 ? (
        <div className="flex flex-1 flex-col px-4">
          <EmptyState
            title={showSummaryStrip ? "Tidak ada hasil" : "Belum ada transaksi"}
            description={
              showSummaryStrip
                ? "Coba ubah kata kunci pencarian atau filter periode dan kategori."
                : "Tekan tombol + untuk menambah transaksi baru."
            }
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
    </section>
  );
}
