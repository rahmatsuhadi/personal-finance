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
      <label
        htmlFor="tx-amount"
        className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted"
      >
        Nominal (Rp)
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-ink-muted">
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
            "w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card pl-10 pr-3.5 py-2.5",
            "font-mono text-base font-bold text-ink-primary tabular-nums placeholder:text-ink-muted/60",
            "shadow-brutal-sm outline-none transition-all duration-75",
            "focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]",
            error && "border-sem-expense",
            disabled && "bg-surface-subtle text-ink-muted cursor-not-allowed"
          )}
        />
      </div>
      {error && (
        <p className="text-xs font-bold text-sem-expense">{error}</p>
      )}
    </div>
  );
}
