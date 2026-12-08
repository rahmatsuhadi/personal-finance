import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function formatIDR(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

// ─── Input Formatter & Parser ───────────────────────────────────────────────

export function formatRupiah(raw: string | number): string {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) return "";
    return new Intl.NumberFormat("id-ID", {
      maximumFractionDigits: 0,
    }).format(Math.floor(Math.abs(raw)));
  }
  const strValue = String(raw);
  const digits = strValue.replace(/\D/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(parseInt(digits, 10));
}

export function parseCurrency(formatted: string | number): number {
  if (typeof formatted === "number") {
    return Number.isFinite(formatted) ? Math.trunc(Math.abs(formatted)) : 0;
  }
  return parseInt(String(formatted).replace(/\D/g, "") || "0", 10);
}

export function formatSignedRupiah(raw: string | number): string {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) return "";
    const isNegative = raw < 0;
    const formatted = new Intl.NumberFormat("id-ID", {
      maximumFractionDigits: 0,
    }).format(Math.floor(Math.abs(raw)));
    return isNegative ? `-${formatted}` : formatted;
  }

  const strValue = String(raw).trim();
  const isNegative = strValue.startsWith("-");
  const digits = strValue.replace(/\D/g, "");
  if (!digits) return isNegative ? "-" : "";

  const num = parseInt(digits, 10);
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(num);
  return isNegative ? `-${formatted}` : formatted;
}

export function parseSignedCurrency(formatted: string | number): number {
  if (typeof formatted === "number") {
    return Number.isFinite(formatted) ? Math.trunc(formatted) : 0;
  }
  const strValue = String(formatted).trim();
  const isNegative = strValue.startsWith("-");
  const digits = strValue.replace(/\D/g, "");
  if (!digits) return 0;
  const num = parseInt(digits, 10);
  return isNegative && num !== 0 ? -num : num;
}