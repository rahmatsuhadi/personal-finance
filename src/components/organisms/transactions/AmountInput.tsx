import { cn } from "@/lib/utils";

interface AmountInputProps {
  amount: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function AmountInput({
  amount,
  onChange,
  error,
  disabled,
}: AmountInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div
        className={cn(
          "rounded-[8px] border-2 bg-surface-hero px-4 py-4 shadow-brutal-md transition-colors",
          error ? "border-sem-expense" : "border-ink-primary"
        )}
      >
        <label
          htmlFor="tx-amount"
          className="block text-xs font-medium text-ink-on-dark-muted mb-2"
        >
          Nominal
        </label>
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[18px] font-bold text-brand-lime shrink-0 select-none">
            Rp
          </span>
          <input
            id="tx-amount"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={amount}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className={cn(
              "w-full min-w-0 bg-transparent outline-none",
              "font-mono text-[28px] font-bold leading-tight text-surface-card tabular-nums",
              "placeholder:text-ink-on-dark-muted/40",
              disabled && "text-ink-on-dark-muted cursor-not-allowed"
            )}
          />
        </div>
        {disabled && (
          <p className="mt-2 text-[11px] font-medium text-ink-on-dark-muted">
            Dihitung otomatis dari rincian barang
          </p>
        )}
      </div>
      {error && (
        <p className="inline-flex self-start rounded-[4px] border border-ink-primary bg-surface-card px-2 py-0.5 text-[11px] font-semibold text-sem-expense">
          {error}
        </p>
      )}
    </div>
  );
}
