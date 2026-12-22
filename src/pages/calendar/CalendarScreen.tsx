import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  addDays,
  addMonths,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";

import { cn, formatIDR } from "@/lib/utils";
import { BrutalButton } from "@/components/atoms";
import { TransactionItem } from "@/components/molecules";
import { CalendarDayDrawer } from "@/components/organisms";
import { MainPageTemplate } from "@/components/templates";
import { useCalendarData } from "@/hooks/useCalendarData";
import { useCategories } from "@/hooks/useCategories";
import { type Transaction } from "@/db/db";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toDateStr(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const DAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

interface DayIndicator {
  hasIncome: boolean;
  hasExpense: boolean;
  hasTransfer: boolean;
}

// ─── CalendarScreen ───────────────────────────────────────────────────────────

export function CalendarScreen() {
  const navigate = useNavigate();
  const calendar = useCalendarData();
  const { categoryMap } = useCategories();

  const [selectedDateStr, setSelectedDateStr] = useState<string>(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const selectedDate = useMemo(() => parseISO(selectedDateStr), [selectedDateStr]);
  const isSelectedToday = isSameDay(selectedDate, calendar.today);

  const { monthIncome, monthExpense, indicatorMap } = useMemo(() => {
    let income = 0;
    let expense = 0;
    const map = new Map<string, DayIndicator>();

    for (const tx of calendar.allTransactions) {
      const current = map.get(tx.date) ?? {
        hasIncome: false,
        hasExpense: false,
        hasTransfer: false,
      };

      if (tx.type === "income") {
        income += tx.amount;
        current.hasIncome = true;
      } else if (tx.type === "expense") {
        expense += tx.amount;
        current.hasExpense = true;
      } else if (tx.type === "transfer") {
        current.hasTransfer = true;
      }

      map.set(tx.date, current);
    }

    return { monthIncome: income, monthExpense: expense, indicatorMap: map };
  }, [calendar.allTransactions]);

  const selectedDayTx = useMemo(
    () => calendar.allTransactions.filter((t) => t.date === selectedDateStr),
    [calendar.allTransactions, selectedDateStr]
  );

  const dayNetDelta = useMemo(() => {
    let net = 0;
    for (const tx of selectedDayTx) {
      if (tx.type === "income") net += tx.amount;
      else if (tx.type === "expense") net -= tx.amount;
    }
    return net;
  }, [selectedDayTx]);

  const monthLabel = capitalizeFirst(
    format(calendar.currentMonth, "MMMM yyyy", { locale: idLocale })
  );
  const monthShortLabel = capitalizeFirst(
    format(calendar.currentMonth, "MMMM", { locale: idLocale })
  );
  const selectedDayLabel = capitalizeFirst(
    format(
      selectedDate,
      selectedDate.getFullYear() === calendar.today.getFullYear()
        ? "EEEE, d MMM"
        : "EEEE, d MMM yyyy",
      { locale: idLocale }
    )
  );

  const selectDate = (date: Date) => {
    setSelectedDateStr(toDateStr(date));
    calendar.setSelectedDate(date);
  };

  const handleGoToday = () => {
    const today = new Date();
    const targetMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    calendar.setCurrentMonth(targetMonth);
    selectDate(today);
  };

  const handlePrevMonth = () => {
    const targetMonth = subMonths(calendar.currentMonth, 1);
    calendar.setCurrentMonth(targetMonth);
    const nextDate = isSameMonth(calendar.today, targetMonth)
      ? calendar.today
      : startOfMonth(targetMonth);
    selectDate(nextDate);
  };

  const handleNextMonth = () => {
    const targetMonth = addMonths(calendar.currentMonth, 1);
    calendar.setCurrentMonth(targetMonth);
    const nextDate = isSameMonth(calendar.today, targetMonth)
      ? calendar.today
      : startOfMonth(targetMonth);
    selectDate(nextDate);
  };

  const handleDayClick = (day: Date) => {
    const clickedStr = toDateStr(day);
    if (clickedStr === selectedDateStr) {
      setIsDrawerOpen(true);
      return;
    }
    selectDate(day);
  };

  const handlePrevDay = () => {
    const prev = subDays(selectedDate, 1);
    selectDate(prev);
    if (!isSameMonth(prev, calendar.currentMonth)) {
      calendar.setCurrentMonth(new Date(prev.getFullYear(), prev.getMonth(), 1));
    }
  };

  const handleNextDay = () => {
    const next = addDays(selectedDate, 1);
    selectDate(next);
    if (!isSameMonth(next, calendar.currentMonth)) {
      calendar.setCurrentMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  };

  const handleInlineTxClick = (tx: Transaction) => {
    navigate(`/transaction/${tx.id}`);
  };

  const handleDrawerTxClick = (tx: Transaction) => {
    setIsDrawerOpen(false);
    navigate(`/transaction/${tx.id}`);
  };

  const handleAddForSelectedDate = () => {
    navigate("/add", { state: { initialTx: { date: selectedDateStr } } });
  };

  return (
    <MainPageTemplate
      headerContent={
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-[18px] font-bold text-ink-primary leading-tight">
              Kalender
            </h1>
            <button
              type="button"
              onClick={handleGoToday}
              className="rounded-[4px] border border-ink-primary bg-surface-card px-2.5 py-1 text-[11px] font-semibold text-ink-primary tactile-flat cursor-pointer shrink-0"
            >
              Hari ini
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat cursor-pointer"
            >
              <ChevronLeft size={16} strokeWidth={2.25} />
            </button>

            <h2 className="font-display text-[14px] font-bold text-ink-primary text-center truncate">
              {monthLabel}
            </h2>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat cursor-pointer"
            >
              <ChevronRight size={16} strokeWidth={2.25} />
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3.5 px-4 pt-1">
        {/* Monthly Cashflow Strip */}
        <div className="grid grid-cols-2 divide-x divide-divider overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card">
          <div className="min-w-0 px-3 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted truncate">
              Masuk {monthShortLabel}
            </p>
            <p className="font-mono text-[14px] font-bold tabular-nums text-sem-income truncate mt-0.5">
              {monthIncome > 0 ? `+${formatIDR(monthIncome)}` : formatIDR(0)}
            </p>
          </div>
          <div className="min-w-0 px-3 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted truncate">
              Keluar {monthShortLabel}
            </p>
            <p className="font-mono text-[14px] font-bold tabular-nums text-sem-expense truncate mt-0.5">
              {monthExpense > 0 ? `-${formatIDR(monthExpense)}` : formatIDR(0)}
            </p>
          </div>
        </div>

        {/* Calendar Grid Card (Structural Flat — no shadow) */}
        <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 pb-2 mb-1.5 border-b border-divider">
            {DAY_LABELS.map((label) => (
              <div key={label} className="text-center">
                <span className="text-[11px] font-semibold text-ink-muted">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendar.days.map((day) => {
              const dateStr = toDateStr(day);
              const isToday = isSameDay(day, calendar.today);
              const isSelected = dateStr === selectedDateStr;
              const inMonth = isSameMonth(day, calendar.currentMonth);
              const indicator = indicatorMap.get(dateStr);

              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={!inMonth}
                  onClick={() => inMonth && handleDayClick(day)}
                  aria-label={format(day, "d MMMM yyyy", { locale: idLocale })}
                  aria-pressed={inMonth ? isSelected : undefined}
                  className={cn(
                    "min-h-[44px] rounded-[6px] flex flex-col items-center justify-center gap-1 py-1 transition-colors",
                    inMonth && "cursor-pointer",
                    inMonth &&
                      isSelected &&
                      "border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary font-bold",
                    inMonth &&
                      isToday &&
                      !isSelected &&
                      "border border-ink-primary bg-surface-sand/60 text-ink-primary font-semibold",
                    inMonth &&
                      !isToday &&
                      !isSelected &&
                      "border border-transparent bg-transparent text-ink-primary font-semibold tactile-flat",
                    !inMonth &&
                      "border border-transparent bg-transparent text-ink-muted/40 font-semibold cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[12px] leading-none tabular-nums",
                      inMonth && isSelected ? "font-bold" : "font-semibold"
                    )}
                  >
                    {format(day, "d")}
                  </span>

                  <div className="flex items-center justify-center gap-1 h-[6px]">
                    {inMonth && indicator && (
                      <>
                        {indicator.hasIncome && (
                          <span className="h-[4px] w-[4px] rounded-full bg-sem-income" />
                        )}
                        {indicator.hasExpense && (
                          <span className="h-[4px] w-[4px] rounded-full bg-sem-expense" />
                        )}
                        {indicator.hasTransfer && (
                          <span className="h-[4px] w-[4px] rounded-full bg-sem-transfer" />
                        )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Inline Legend */}
          <div className="mt-2.5 pt-2.5 border-t border-divider flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sem-income" />
              <span className="text-[11px] font-medium text-ink-muted">Masuk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sem-expense" />
              <span className="text-[11px] font-medium text-ink-muted">Keluar</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sem-transfer" />
              <span className="text-[11px] font-medium text-ink-muted">Transfer</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[2px] border border-ink-primary bg-brand-lime" />
              <span className="text-[11px] font-medium text-ink-muted">Dipilih</span>
            </div>
          </div>
        </div>

        {/* Inline Selected-Day Ledger Panel */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="font-display text-[14px] font-bold text-ink-primary truncate">
              {selectedDayLabel}
            </h3>

            <div className="flex items-center gap-2 shrink-0">
              {selectedDayTx.length > 0 && (
                <span
                  className={cn(
                    "rounded-[4px] border border-divider bg-surface-card px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums",
                    dayNetDelta > 0 && "text-sem-income",
                    dayNetDelta < 0 && "text-sem-expense",
                    dayNetDelta === 0 && "text-ink-muted"
                  )}
                >
                  {dayNetDelta > 0
                    ? `+${formatIDR(dayNetDelta)}`
                    : dayNetDelta < 0
                      ? `-${formatIDR(Math.abs(dayNetDelta))}`
                      : formatIDR(0)}
                </span>
              )}

              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="rounded-[4px] border border-ink-primary bg-surface-card px-2 py-1 text-[11px] font-semibold text-ink-primary tactile-flat cursor-pointer shrink-0"
              >
                Lihat sheet
              </button>
            </div>
          </div>

          {selectedDayTx.length > 0 ? (
            <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
              {selectedDayTx.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  categoryName={
                    tx.categoryId ? categoryMap.get(tx.categoryId)?.name : undefined
                  }
                  onClick={() => handleInlineTxClick(tx)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-[8px] border border-ink-primary bg-surface-card px-4 py-5 text-center">
              <p className="text-[12px] font-medium text-ink-muted">
                {isSelectedToday
                  ? "Belum ada transaksi hari ini"
                  : "Belum ada transaksi di tanggal ini"}
              </p>
              <BrutalButton
                variant="primary"
                size="sm"
                onClick={handleAddForSelectedDate}
              >
                <Plus size={14} strokeWidth={2.5} />
                <span>Catat</span>
              </BrutalButton>
            </div>
          )}
        </section>
      </div>

      {/* Day Detail Bottom Sheet */}
      {isDrawerOpen && (
        <CalendarDayDrawer
          selectedDate={selectedDate}
          transactions={selectedDayTx}
          categoryMap={categoryMap}
          onClose={() => setIsDrawerOpen(false)}
          onPrevDay={handlePrevDay}
          onNextDay={handleNextDay}
          onTxClick={handleDrawerTxClick}
        />
      )}
    </MainPageTemplate>
  );
}
