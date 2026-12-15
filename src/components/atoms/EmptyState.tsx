import { type LucideIcon, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  bgColor?: string;
  className?: string;
  onClick?: () => void;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  bgColor = "bg-sem-warning-surface",
  className,
  onClick,
}: EmptyStateProps) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      {...(onClick ? { type: "button" as const } : {})}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center py-16 px-6 w-full text-center",
        onClick &&
          "rounded-[8px] border-[1.5px] border-dashed border-ink-primary bg-surface-card tactile-sm cursor-pointer",
        className
      )}
    >
      <div className={cn("rounded-[8px] border-[1.5px] border-ink-primary p-5 shadow-brutal-lg mb-4", bgColor)}>
        <Icon size={48} strokeWidth={2.5} className="mx-auto text-ink-primary" />
      </div>
      <p className="font-display text-base font-bold text-ink-primary">
        {title}
      </p>
      {description && (
        <p className="text-xs font-medium text-ink-muted mt-1 max-w-xs mx-auto">
          {description}
        </p>
      )}
    </Component>
  );
}
