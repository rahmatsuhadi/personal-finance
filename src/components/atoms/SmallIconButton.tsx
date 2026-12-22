import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface SmallIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  variant?: "lime" | "rose" | "purple" | "sand" | "cyan" | "yellow" | "transparent" | "white" | "black";
  size?: "xs" | "sm" | "md" | "lg";
  shadow?: boolean;
  strokeWidth?: number;
}

export const SmallIconButton = forwardRef<HTMLButtonElement, SmallIconButtonProps>(
  (
    {
      icon: Icon,
      variant = "white",
      size = "sm",
      shadow = false,
      strokeWidth = 2.25,
      className,
      ...props
    },
    ref
  ) => {
    const baseClass = cn(
      "flex items-center justify-center rounded-[8px] border shrink-0 select-none cursor-pointer",
      "disabled:opacity-50 disabled:pointer-events-none"
    );

    const variants = {
      lime: "border-ink-primary border-[1.5px] bg-brand-lime text-ink-primary",
      rose: "border-ink-primary bg-surface-card text-sem-expense",
      purple: "border-ink-primary bg-surface-sand text-ink-primary",
      sand: "border-ink-primary bg-surface-sand text-ink-primary",
      cyan: "border-ink-primary bg-surface-card text-ink-primary",
      yellow: "border-ink-primary bg-surface-sand text-ink-primary",
      transparent: "border-transparent bg-transparent text-ink-primary",
      white: "border-ink-primary bg-surface-card text-ink-primary",
      black: "border-ink-primary bg-surface-hero text-surface-card",
    };

    const sizes = {
      xs: "h-7 w-7",
      sm: "h-8 w-8",
      md: "h-9 w-9",
      lg: "h-10 w-10",
    };

    const iconSizes = {
      xs: 13,
      sm: 14,
      md: 16,
      lg: 18,
    };

    const shadowClass = shadow && variant !== "transparent" ? "tactile-sm" : "tactile-flat";

    return (
      <button
        ref={ref}
        className={cn(baseClass, variants[variant], sizes[size], shadowClass, className)}
        {...props}
      >
        <Icon size={iconSizes[size]} strokeWidth={strokeWidth} />
      </button>
    );
  }
);

SmallIconButton.displayName = "SmallIconButton";
