import { cn } from "@/lib/utils";

export interface SummaryCardProps {
  label: string;
  value: string;
  subtitle?: string;
  bgColor: string;
  className?: string;
}

export function SummaryCard({
  label,
  value,
  subtitle,
  bgColor,
  className,
}: SummaryCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-[8px] border-[1.5px] border-ink-primary p-3 shadow-brutal-sm",
        bgColor,
        className
      )}
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.04em] opacity-80">
        {label}
      </p>
      <p className="font-mono text-sm font-bold leading-tight mt-0.5 tabular-nums">
        {value}
      </p>
      {subtitle && (
        <p className="text-[11px] font-semibold opacity-80 mt-1 truncate">{subtitle}</p>
      )}
    </div>
  );
}
