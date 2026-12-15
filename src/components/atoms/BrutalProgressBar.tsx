import { cn } from "@/lib/utils";

interface BrutalProgressBarProps {
  percentage: number;
  status: "safe" | "warning" | "critical";
  className?: string;
}

export function BrutalProgressBar({ percentage, status, className }: BrutalProgressBarProps) {
  const boundedPercentage = Math.min(100, Math.max(0, percentage));

  const fillColors: Record<BrutalProgressBarProps["status"], string> = {
    safe: "bg-sem-income",
    warning: "bg-[#D97706]",
    critical: "bg-sem-expense",
  };

  return (
    <div
      className={cn(
        "w-full h-3.5 rounded-full border-[1.5px] border-ink-primary bg-surface-subtle overflow-hidden flex",
        className
      )}
    >
      {boundedPercentage > 0 && (
        <div
          className={cn(
            "h-full",
            fillColors[status],
            boundedPercentage < 100 && "border-r-[1.5px] border-ink-primary"
          )}
          style={{ width: `${boundedPercentage}%` }}
        />
      )}
    </div>
  );
}
