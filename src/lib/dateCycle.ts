import {
  addMonths,
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
  subDays,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";

export const BILLING_START_DAY_KEY = "kantiarta_billing_start_day";
export const BILLING_CYCLE_EVENT = "kantiarta:billing-cycle-changed";

export interface CycleRange {
  startDate: Date;
  endDate: Date;
  startStr: string;
  endStr: string;
  label: string;
}

export function clampBillingDay(day: number): number {
  if (!Number.isFinite(day)) return 1;
  const intDay = Math.trunc(day);
  return Math.min(28, Math.max(1, intDay));
}

export function getBillingStartDay(): number {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    return 1;
  }
  const raw = window.localStorage.getItem(BILLING_START_DAY_KEY);
  if (!raw) return 1;
  return clampBillingDay(Number(raw));
}

export function setBillingStartDay(day: number): number {
  const clamped = clampBillingDay(day);
  if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
    window.localStorage.setItem(BILLING_START_DAY_KEY, String(clamped));
    window.dispatchEvent(new Event(BILLING_CYCLE_EVENT));
  }
  return clamped;
}

/**
 * Parse a YYYY-MM-DD string into a local Date without UTC shift.
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Compute the local monthly/payday cycle range containing `referenceDate`.
 * Never uses `.toISOString()` so WIB/local dates never shift at 00:00-06:59.
 */
export function getCycleRangeForDate(
  referenceDate: Date,
  billingStartDay = 1
): CycleRange {
  const startDay = clampBillingDay(billingStartDay);

  if (startDay <= 1) {
    const startDate = startOfMonth(referenceDate);
    const endDate = endOfMonth(referenceDate);
    return {
      startDate,
      endDate,
      startStr: format(startDate, "yyyy-MM-dd"),
      endStr: format(endDate, "yyyy-MM-dd"),
      label: format(referenceDate, "MMMM yyyy", { locale: idLocale }),
    };
  }

  const y = referenceDate.getFullYear();
  const m = referenceDate.getMonth();
  const d = referenceDate.getDate();

  const startDate =
    d >= startDay ? new Date(y, m, startDay) : new Date(y, m - 1, startDay);
  const nextCycleStart =
    d >= startDay ? new Date(y, m + 1, startDay) : new Date(y, m, startDay);
  const endDate = subDays(nextCycleStart, 1);

  const label = `${format(startDate, "d MMM", { locale: idLocale })} – ${format(
    endDate,
    "d MMM yyyy",
    { locale: idLocale }
  )}`;

  return {
    startDate,
    endDate,
    startStr: format(startDate, "yyyy-MM-dd"),
    endStr: format(endDate, "yyyy-MM-dd"),
    label,
  };
}

/**
 * Shift from the cycle containing `referenceDate` by `deltaMonths` cycles.
 */
export function shiftCycleDate(
  referenceDate: Date,
  deltaMonths: number,
  billingStartDay = 1
): Date {
  const startDay = clampBillingDay(billingStartDay);
  const current = getCycleRangeForDate(referenceDate, startDay);
  const shifted = addMonths(current.startDate, deltaMonths);
  return new Date(shifted.getFullYear(), shifted.getMonth(), startDay);
}

export function getYearRangeForDate(referenceDate: Date): CycleRange {
  const startDate = startOfYear(referenceDate);
  const endDate = endOfYear(referenceDate);
  return {
    startDate,
    endDate,
    startStr: format(startDate, "yyyy-MM-dd"),
    endStr: format(endDate, "yyyy-MM-dd"),
    label: format(referenceDate, "yyyy"),
  };
}
