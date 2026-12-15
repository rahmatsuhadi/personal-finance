import { type InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

// ─── Brutal Input Atom ────────────────────────────────────────────────────────

interface BrutalInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const BrutalInput = forwardRef<HTMLInputElement, BrutalInputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "w-full rounded-[6px] border-[1.5px] bg-surface-card px-3.5 py-2.5",
            "text-sm font-medium text-ink-primary placeholder:text-ink-muted/60",
            "shadow-brutal-sm outline-none transition-all duration-75",
            "focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]",
            error ? "border-sem-expense" : "border-ink-primary",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs font-bold text-sem-expense">{error}</p>
        )}
      </div>
    );
  }
);

BrutalInput.displayName = "BrutalInput";
