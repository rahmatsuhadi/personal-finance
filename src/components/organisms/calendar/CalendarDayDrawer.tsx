import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Inbox, Plus, X } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

import { cn, formatIDR } from "@/lib/utils";
import { BrutalButton, SmallIconButton } from "@/components/atoms";
import { TransactionItem } from "@/components/molecules";
import { type Category, type Transaction } from "@/db/db";

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export interface CalendarDayDrawerProps {
  selectedDate: Date;
  transactions: Transaction[];
  categoryMap?: Map<string, Category>;
  onClose: () => void;
  onPrevDay: () => void;
  onNextDay: () => void;
  onTxClick: (tx: Transaction) => void;
}

export function CalendarDayDrawer({
  selectedDate,
  transactions,
  categoryMap,
  onClose,
  onPrevDay,
  onNextDay,
  onTxClick,
}: CalendarDayDrawerProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const dateLabel = capitalizeFirst(
    format(selectedDate, "EEEE, d MMM yyyy", { locale: idLocale })
  );

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const handleAddTransaction = () => {
    onClose();
    navigate("/add", { state: { initialTx: { date: dateStr } } });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[65] bg-ink-primary/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Transaksi ${dateLabel}`}
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[70] mx-auto w-full max-w-[430px] max-h-[80vh] flex flex-col",
          "rounded-t-[16px] border-t-2 border-x-2 border-ink-primary bg-surface-card",
          "pb-[var(--safe-bottom)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="h-1 w-10 rounded-full bg-divider" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-center gap-2 border-b border-divider px-4 pt-1 pb-3 shrink-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <SmallIconButton
              onClick={onPrevDay}
              icon={ChevronLeft}
              variant="white"
              size="sm"
              shadow={false}
              aria-label="Hari sebelumnya"
            />
            <SmallIconButton
              onClick={onNextDay}
              icon={ChevronRight}
              variant="white"
              size="sm"
              shadow={false}
              aria-label="Hari berikutnya"
            />
          </div>

          <p className="flex-1 text-center font-display text-[14px] font-bold text-ink-primary truncate px-1">
            {dateLabel}
          </p>

          <SmallIconButton
            onClick={onClose}
            icon={X}
            variant="white"
            size="sm"
            shadow={false}
            aria-label="Tutup"
          />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
          {/* Daily Summary Strip */}
          <div className="grid grid-cols-2 divide-x divide-divider overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card">
            <div className="min-w-0 px-3 py-2.5">
              <p className="text-[11px] font-medium text-ink-muted">Masuk</p>
              <p className="font-mono text-[14px] font-bold tabular-nums text-sem-income truncate mt-0.5">
                {income > 0 ? `+${formatIDR(income)}` : formatIDR(0)}
              </p>
            </div>
            <div className="min-w-0 px-3 py-2.5">
              <p className="text-[11px] font-medium text-ink-muted">Keluar</p>
              <p className="font-mono text-[14px] font-bold tabular-nums text-sem-expense truncate mt-0.5">
                {expense > 0 ? `-${formatIDR(expense)}` : formatIDR(0)}
              </p>
            </div>
          </div>

          {/* Ledger List */}
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-[8px] border border-divider bg-surface-canvas/50 px-4 py-8 text-center">
              <Inbox size={32} strokeWidth={1.75} className="text-ink-muted" />
              <p className="text-[12px] font-medium text-ink-muted">
                Belum ada transaksi di tanggal ini
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <p className="font-display text-[12px] font-bold text-ink-primary">
                  Daftar transaksi
                </p>
                <span className="font-mono text-[11px] font-medium tabular-nums text-ink-muted">
                  {transactions.length} transaksi
                </span>
              </div>

              <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
                {transactions.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    categoryName={
                      tx.categoryId ? categoryMap?.get(tx.categoryId)?.name : undefined
                    }
                    onClick={() => onTxClick(tx)}
                  />
                ))}
              </div>

              <p className="text-[11px] font-medium text-ink-muted px-0.5">
                Ketuk transaksi untuk melihat detail, edit, atau hapus.
              </p>
            </div>
          )}
        </div>

        {/* Sticky Bottom Footer */}
        <div className="shrink-0 border-t border-divider bg-surface-card px-4 py-3">
          <BrutalButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleAddTransaction}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Tambah transaksi</span>
          </BrutalButton>
        </div>
      </div>
    </>
  );
}
