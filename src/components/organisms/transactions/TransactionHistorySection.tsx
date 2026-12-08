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
      <div className="flex flex-col gap-2 px-4 py-3 border-b-2 border-brutal-black bg-brutal-bg sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider">
            Riwayat Transaksi
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
            {PERIOD_LABELS[filterPeriod]} · {TYPE_LABELS[filterType]}
          </span>
        </div>

        {onSearchChange && (
          <div className="relative flex items-center">
            <Search
              size={14}
              strokeWidth={2.5}
              className="absolute left-3 text-brutal-black/50 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari transaksi... (cth. bensin, kopi)"
              className="w-full border-2 border-brutal-black bg-brutal-white pl-8 pr-8 py-1.5 text-xs font-bold placeholder:font-medium placeholder:text-brutal-black/40 outline-none shadow-brutal-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 p-0.5 text-brutal-black/60 hover:text-brutal-black"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>
        )}

        {showSummaryStrip && filteredSummary && (
          <div className="flex items-center justify-between gap-2 border-2 border-brutal-black bg-brutal-yellow px-2.5 py-1.5 text-[10px] font-black uppercase">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{filteredSummary.count} transaksi</span>
              {filteredSummary.income > 0 && (
                <span className="text-brutal-emerald">
                  +{formatIDR(filteredSummary.income)}
                </span>
              )}
              {filteredSummary.expense > 0 && (
                <span className="text-brutal-rose">
                  -{formatIDR(filteredSummary.expense)}
                </span>
              )}
            </div>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="underline shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {grouped.length === 0 ? (
        <EmptyState
          title={showSummaryStrip ? "Tidak Ada Hasil" : "Belum Ada Transaksi"}
          description={
            showSummaryStrip
              ? "Coba ubah kata kunci pencarian atau filter periode/kategori."
              : "Tekan tombol + untuk menambah transaksi baru."
          }
          bgColor="bg-brutal-yellow"
          className="flex-1"
        />
      ) : (
        <div className="flex flex-col border-b-2 border-brutal-black divide-y-2 divide-brutal-black">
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
