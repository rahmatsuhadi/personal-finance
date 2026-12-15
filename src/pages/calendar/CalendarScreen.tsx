import { useNavigate } from "react-router-dom";
import { 
  ChevronLeft, 
  ChevronRight, 
  CalendarDays 
} from "lucide-react";
import { format, isSameDay, isSameMonth } from "date-fns";
import { id as idLocale } from "date-fns/locale";

import { cn } from "@/lib/utils";
import { SmallIconButton } from "@/components/atoms";
import { CalendarDayDrawer } from "@/components/organisms";
import { useCalendarData } from "@/hooks/useCalendarData";
import { useCategories } from "@/hooks/useCategories";
import { type Transaction } from "@/db/db";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toDateStr(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

const DAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

// ─── CalendarScreen ───────────────────────────────────────────────────────────

export function CalendarScreen() {
  const navigate = useNavigate();
  const calendar = useCalendarData();
  const { categoryMap } = useCategories();

  const selectedDayTx = calendar.selectedDate
    ? calendar.allTransactions.filter((t) => t.date === toDateStr(calendar.selectedDate!))
    : [];

  const handleTxClick = (tx: Transaction) => {
    calendar.setSelectedDate(null);
    navigate(`/transaction/${tx.id}`);
  };

  const monthLabel = format(calendar.currentMonth, "MMMM yyyy", { locale: idLocale });

  return (
    <div
      className="flex flex-col h-full bg-surface-canvas pb-20"
      style={{ paddingTop: "var(--safe-top)" }}
    >
      {/* Header */}
      <div className="border-b-[1.5px] border-ink-primary bg-surface-card px-4 py-3 text-ink-primary">
        <div className="flex items-center justify-between">
          <SmallIconButton
            onClick={calendar.handlePrevMonth}
            icon={ChevronLeft}
            variant="white"
            size="md"
          />
          <h1 className="font-display text-base font-bold capitalize text-ink-primary">
            {monthLabel}
          </h1>
          <SmallIconButton
            onClick={calendar.handleNextMonth}
            icon={ChevronRight}
            variant="white"
            size="md"
          />
        </div>
      </div>

      {/* Floating Calendar Card */}
      <div className="px-4 pt-3 shrink-0">
        <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-2.5 shadow-brutal-md">
          {/* Day Labels */}
          <div className="grid grid-cols-7 gap-1 pb-2 mb-1 border-b border-divider">
            {DAY_LABELS.map((d) => (
              <div key={d} className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
                  {d}
                </span>
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendar.days.map((day, i) => {
              const dateStr = toDateStr(day);
              const isToday = isSameDay(day, calendar.today);
              const isSelected = calendar.selectedDate
                ? isSameDay(day, calendar.selectedDate)
                : false;
              const inMonth = isSameMonth(day, calendar.currentMonth);
              const summary = calendar.summaryMap.get(dateStr);
              const hasTx = Boolean(summary);

              return (
                <button
                  key={i}
                  type="button"
                  disabled={!inMonth}
                  onClick={() => inMonth && calendar.setSelectedDate(day)}
                  className={cn(
                    "min-h-[46px] rounded-[6px] border-[1.5px] flex flex-col items-center justify-center gap-1 py-1.5 transition-colors",
                    inMonth && "cursor-pointer",
                    inMonth &&
                      isSelected &&
                      "border-ink-primary bg-brand-lime text-ink-primary shadow-brutal-sm",
                    inMonth &&
                      isToday &&
                      !isSelected &&
                      "border-ink-primary bg-surface-subtle text-ink-primary",
                    inMonth &&
                      !isToday &&
                      !isSelected &&
                      "border-transparent bg-transparent text-ink-primary tactile-flat",
                    !inMonth &&
                      "border-transparent bg-transparent text-ink-muted opacity-35 cursor-default"
                  )}
                >
                  <span className="font-mono text-xs font-bold leading-none tabular-nums">
                    {format(day, "d")}
                  </span>

                  <div className="flex items-center gap-1 h-2">
                    {hasTx && inMonth && summary && (
                      <>
                        {summary.income > 0 && (
                          <span className="h-1.5 w-1.5 rounded-full bg-sem-income" />
                        )}
                        {summary.expense > 0 && (
                          <span className="h-1.5 w-1.5 rounded-full bg-sem-expense" />
                        )}
                        {summary.income === 0 &&
                          summary.expense === 0 &&
                          summary.count > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-sem-transfer" />
                          )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 pt-3 flex flex-wrap gap-x-4 gap-y-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sem-income" />
          <span className="text-[11px] font-semibold text-ink-muted">Pemasukan</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sem-expense" />
          <span className="text-[11px] font-semibold text-ink-muted">Pengeluaran</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-ink-primary bg-surface-subtle" />
          <span className="text-[11px] font-semibold text-ink-muted">Hari Ini</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-ink-primary bg-brand-lime" />
          <span className="text-[11px] font-semibold text-ink-muted">Dipilih</span>
        </div>
      </div>

      {/* Empty state */}
      {!calendar.selectedDate && (
        <div className="flex flex-col items-center justify-center flex-1 gap-2 p-6">
          <CalendarDays size={48} strokeWidth={2.5} className="text-ink-muted/60 mb-2" />
          <p className="text-xs font-semibold text-ink-muted text-center">
            Ketuk tanggal untuk melihat transaksi
          </p>
        </div>
      )}

      {/* Day Drawer */}
      {calendar.selectedDate && (
        <CalendarDayDrawer
          selectedDate={calendar.selectedDate}
          transactions={selectedDayTx}
          categoryMap={categoryMap}
          onClose={() => calendar.setSelectedDate(null)}
          onPrevDay={calendar.handlePrevDay}
          onNextDay={calendar.handleNextDay}
          onTxClick={handleTxClick}
        />
      )}
    </div>
  );
}
