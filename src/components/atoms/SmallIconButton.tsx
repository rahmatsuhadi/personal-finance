import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface SmallIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  variant?: "lime" | "rose" | "purple" | "cyan" | "yellow" | "transparent" | "white" | "black";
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
      shadow = true,
      strokeWidth = 2.5,
      className,
      ...props
    },
    ref
  ) => {
    const baseClass = cn(
      "flex items-center justify-center rounded-[6px] border-[1.5px] shrink-0 select-none cursor-pointer",
      "disabled:opacity-50 disabled:pointer-events-none"
    );

    const variants = {
      lime: "border-ink-primary bg-brand-lime text-ink-primary",
      rose: "border-ink-primary bg-sem-expense text-white",
      purple: "border-ink-primary bg-ai-violet-surface text-ai-violet",
      cyan: "border-ink-primary bg-[#E5F7FC] text-[#0C5E78]",
      yellow: "border-ink-primary bg-sem-warning-surface text-sem-warning",
      transparent: "border-transparent bg-transparent text-ink-primary",
      white: "border-ink-primary bg-surface-card text-ink-primary",
      black: "border-ink-primary bg-ink-primary text-white",
    };

    const sizes = {
      xs: "h-7 w-7",
      sm: "h-8 w-8",
      md: "h-9 w-9",
      lg: "h-10 w-10",
    };

    const iconSizes = {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
    };

    const shadowClass = shadow && variant !== "transparent" ? "tactile-sm" : "tactile-flat";

    return (
      <button
        ref={ref}
        className={cn(
          baseClass,
          variants[variant],
          sizes[size],
          shadowClass,
          className
        )}
        {...props}
      >
        <Icon size={iconSizes[size]} strokeWidth={strokeWidth} />
      </button>
    );
  }
);

SmallIconButton.displayName = "SmallIconButton";
