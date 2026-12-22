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
  bgColor = "bg-surface-sand",
  className,
  onClick,
}: EmptyStateProps) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      {...(onClick ? { type: "button" as const } : {})}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center rounded-[8px] border border-dashed border-ink-primary bg-surface-card px-6 py-10 w-full text-center",
        onClick && "tactile-flat cursor-pointer",
        className
      )}
    >
      <div className={cn("rounded-[8px] border border-ink-primary p-3.5 mb-3", bgColor)}>
        <Icon size={28} strokeWidth={2} className="mx-auto text-ink-primary" />
      </div>
      <p className="font-display text-sm font-bold text-ink-primary">
        {title}
      </p>
      {description && (
        <p className="text-xs font-medium text-ink-muted mt-1 max-w-xs mx-auto leading-relaxed">
          {description}
        </p>
      )}
    </Component>
  );
}
