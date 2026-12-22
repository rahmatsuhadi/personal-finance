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
            className="text-xs font-semibold text-ink-muted"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "w-full rounded-[8px] border bg-surface-card px-3.5 py-2.5",
            "text-sm font-medium text-ink-primary placeholder:text-ink-muted/60",
            "outline-none transition-colors focus:border-[1.5px]",
            error ? "border-sem-expense" : "border-ink-primary",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs font-semibold text-sem-expense">{error}</p>
        )}
      </div>
    );
  }
);

BrutalInput.displayName = "BrutalInput";
