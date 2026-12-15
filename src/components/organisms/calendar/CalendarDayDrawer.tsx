import { ChevronLeft, ChevronRight, X, ArrowDown, ArrowUp, ArrowLeftRight, Inbox } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { cn, formatIDR } from "@/lib/utils";
import { SmallIconButton } from "@/components/atoms/SmallIconButton";
import { type Category, type Transaction } from "@/db/db";

const TYPE_ICON: Record<Transaction["type"], React.ReactNode> = {
  income: <ArrowDown size={18} strokeWidth={2.5} />,
  expense: <ArrowUp size={18} strokeWidth={2.5} />,
  transfer: <ArrowLeftRight size={18} strokeWidth={2.5} />,
};

const TYPE_TEXT_COLOR: Record<Transaction["type"], string> = {
  income: "text-sem-income",
  expense: "text-sem-expense",
  transfer: "text-sem-transfer",
};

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
  const dateLabel = format(selectedDate, "EEEE, d MMMM yyyy", { locale: idLocale });

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-ink-primary/50" onClick={onClose} />
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[60] mx-auto w-full max-w-[430px] max-h-[75vh] flex flex-col",
          "rounded-t-[16px] border-t-2 sm:border-x-2 border-ink-primary bg-surface-canvas",
          "pb-[calc(var(--safe-bottom)+16px)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Header */}
        <div className="flex items-center border-b border-divider px-4 py-3 shrink-0">
          <SmallIconButton
            onClick={onPrevDay}
            icon={ChevronLeft}
            variant="white"
            size="sm"
            className="mr-2"
          />
          <p className="flex-1 text-center font-display text-xs font-bold text-ink-primary">
            {dateLabel}
          </p>
          <SmallIconButton
            onClick={onNextDay}
            icon={ChevronRight}
            variant="white"
            size="sm"
            className="ml-2"
          />
          <SmallIconButton
            onClick={onClose}
            icon={X}
            variant="white"
            size="sm"
            className="ml-2"
          />
        </div>

        {/* Summary strip */}
        {transactions.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5 px-4 py-3 shrink-0">
            <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-sem-income-surface text-sem-income p-2.5 text-center shadow-brutal-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em]">Masuk</p>
              <p className="font-mono text-xs font-bold tabular-nums">{formatIDR(income)}</p>
            </div>
            <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-sem-expense-surface text-sem-expense p-2.5 text-center shadow-brutal-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em]">Keluar</p>
              <p className="font-mono text-xs font-bold tabular-nums">{formatIDR(expense)}</p>
            </div>
          </div>
        )}

        {/* Transaction List */}
        <div className="overflow-y-auto flex-1">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <Inbox size={48} strokeWidth={2.5} className="text-ink-muted/60 mb-2" />
              <p className="text-xs font-semibold text-ink-muted">
                Tidak ada transaksi hari ini
              </p>
            </div>
          ) : (
            <ul className="mx-4 mb-4 overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card shadow-brutal-sm divide-y divide-divider">
              {transactions.map((tx) => (
                <li key={tx.id}>
                  <button
                    type="button"
                    onClick={() => onTxClick(tx)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left bg-surface-card tactile-flat cursor-pointer"
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary",
                        tx.type === "income" && "bg-sem-income-surface text-sem-income",
                        tx.type === "expense" && "bg-sem-expense-surface text-sem-expense",
                        tx.type === "transfer" && "bg-sem-transfer-surface text-sem-transfer"
                      )}
                    >
                      {TYPE_ICON[tx.type]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-ink-primary truncate">{tx.description}</p>
                      <p className="text-[11px] font-medium text-ink-muted truncate">
                        {tx.type === "transfer"
                          ? "Transfer"
                          : (tx.categoryId ? categoryMap?.get(tx.categoryId)?.name : undefined) ??
                            "Tanpa Kategori"}
                      </p>
                    </div>
                    <p
                      className={cn(
                        "font-mono text-sm font-bold tabular-nums shrink-0",
                        TYPE_TEXT_COLOR[tx.type]
                      )}
                    >
                      {tx.type === "income" ? "+" : tx.type === "expense" ? "-" : ""}
                      {formatIDR(tx.amount)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
