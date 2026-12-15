import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface MetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  bgColor: string;
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  bgColor,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col rounded-[8px] border-[1.5px] border-ink-primary p-3 shadow-brutal-sm",
        bgColor,
        className
      )}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <Icon size={12} strokeWidth={2.5} />
        <span className="text-[11px] font-bold uppercase tracking-[0.04em]">
          {label}
        </span>
      </div>
      <p className="font-mono text-sm font-bold leading-tight tabular-nums">{value}</p>
    </div>
  );
}
