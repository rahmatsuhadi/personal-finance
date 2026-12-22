import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

// ─── Brutal Button Atom ───────────────────────────────────────────────────────

interface BrutalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "dark" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export const BrutalButton = forwardRef<HTMLButtonElement, BrutalButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClass =
      "inline-flex items-center justify-center gap-1.5 rounded-[8px] border-[1.5px] font-sans font-bold select-none cursor-pointer disabled:opacity-50 disabled:pointer-events-none";

    const variants = {
      primary:
        "border-ink-primary bg-brand-lime text-ink-primary tactile-md",
      accent:
        "border-ink-primary bg-brand-lime text-ink-primary tactile-md",
      dark:
        "border-ink-primary bg-surface-hero text-surface-card tactile-md",
      secondary:
        "border-ink-primary bg-surface-card text-ink-primary tactile-flat",
      danger:
        "border-ink-primary bg-sem-expense text-surface-card tactile-md",
      ghost:
        "border-transparent bg-transparent text-ink-primary tactile-flat",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2.5 text-sm",
      lg: "px-5 py-3.5 text-sm",
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          baseClass,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

BrutalButton.displayName = "BrutalButton";
