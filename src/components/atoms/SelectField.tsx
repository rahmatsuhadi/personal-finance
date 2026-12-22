import { type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── SelectField Atom ─────────────────────────────────────────────────────────
// Tappable field that opens SelectPickerScreen via stack overlay.

interface SelectFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  value?: string;
  valueHint?: string;
  accentColor?: string;
  error?: string;
  onClick: () => void;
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
      <label htmlFor={id} className="text-xs font-semibold text-ink-muted">
        {label}
      </label>

      <button
        id={id}
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "flex w-full items-center gap-3 rounded-[8px] border bg-surface-card",
          "px-3.5 py-2.5 text-left tactile-flat cursor-pointer",
          error ? "border-sem-expense" : "border-ink-primary",
          disabled && "opacity-50 pointer-events-none"
        )}
      >
        {accentColor && (
          <div
            className="h-6 w-1 shrink-0 rounded-none"
            style={{ backgroundColor: accentColor }}
          />
        )}

        {leading && <span className="shrink-0 text-ink-muted">{leading}</span>}

        <span className="flex-1 min-w-0">
          {hasValue ? (
            <span className="flex flex-col">
              <span className="text-sm font-bold text-ink-primary">{value}</span>
              {valueHint && (
                <span className="text-[11px] font-medium text-ink-muted mt-0.5 tabular-nums">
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

        <ChevronRight size={16} strokeWidth={2.25} className="shrink-0 text-ink-muted" />
      </button>

      {error && <p className="text-xs font-semibold text-sem-expense">{error}</p>}
    </div>
  );
}
