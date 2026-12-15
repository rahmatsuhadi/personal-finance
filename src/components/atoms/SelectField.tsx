import { type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── SelectField Atom ─────────────────────────────────────────────────────────
// Tappable field yang terlihat seperti input, tapi saat diklik membuka
// SelectPickerScreen melalui stack navigation.

interface SelectFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  value?: string;
  /** Sublabel kecil di bawah value (e.g. saldo wallet) */
  valueHint?: string;
  /** Strip warna kiri sebagai visual indicator */
  accentColor?: string;
  error?: string;
  onClick: () => void;
  /** Optional leading node (icon/dot) */
  leading?: ReactNode;
  disabled?: boolean;
}

export function SelectField({
  id,
  label,
  placeholder = "Ketuk untuk memilih...",
  value,
  valueHint,
  accentColor,
  error,
  onClick,
  leading,
  disabled = false,
}: SelectFieldProps) {
  const hasValue = Boolean(value);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {/* Label */}
      <label
        htmlFor={id}
        className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted"
      >
        {label}
      </label>

      {/* Tappable Field */}
      <button
        id={id}
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "flex w-full items-center gap-3 rounded-[6px] border-[1.5px] bg-surface-card",
          "px-3.5 py-2.5 text-left tactile-sm cursor-pointer",
          error ? "border-sem-expense" : "border-ink-primary",
          disabled && "opacity-50 pointer-events-none"
        )}
      >
        {/* Accent Color Strip */}
        {accentColor && (
          <div
            className="h-6 w-1.5 shrink-0 rounded-full border border-ink-primary"
            style={{ backgroundColor: accentColor }}
          />
        )}

        {/* Leading slot */}
        {leading && (
          <span className="shrink-0 text-ink-muted">{leading}</span>
        )}

        {/* Value or Placeholder */}
        <span className="flex-1 min-w-0">
          {hasValue ? (
            <span className="flex flex-col">
              <span className="text-sm font-bold text-ink-primary">{value}</span>
              {valueHint && (
                <span className="text-[11px] font-medium text-ink-muted mt-0.5">
                  {valueHint}
                </span>
              )}
            </span>
          ) : (
            <span className="text-sm font-medium text-ink-muted/70">
              {placeholder}
            </span>
          )}
        </span>

        {/* Chevron */}
        <ChevronRight
          size={16}
          strokeWidth={2.5}
          className="shrink-0 text-ink-muted"
        />
      </button>

      {/* Error */}
      {error && (
        <p className="text-xs font-bold text-sem-expense">{error}</p>
      )}
    </div>
  );
}
