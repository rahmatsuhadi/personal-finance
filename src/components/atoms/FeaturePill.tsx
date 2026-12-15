import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface FeaturePillProps {
  icon: LucideIcon;
  label: string;
  color: string;
  className?: string;
}

export function FeaturePill({
  icon: Icon,
  label,
  color,
  className,
}: FeaturePillProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink-primary px-3 py-1.5",
        "shadow-brutal-sm text-ink-primary",
        color,
        className
      )}
    >
      <Icon size={14} strokeWidth={2.5} />
      <span className="text-[11px] font-bold tracking-[0.02em]">{label}</span>
    </div>
  );
}
