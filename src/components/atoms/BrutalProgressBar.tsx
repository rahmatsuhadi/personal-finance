import { cn } from "@/lib/utils";

interface BrutalProgressBarProps {
  percentage: number;
  status: "safe" | "warning" | "critical";
  className?: string;
}

export function BrutalProgressBar({
  percentage,
  status,
  className,
}: BrutalProgressBarProps) {
  const boundedPercentage = Math.min(100, Math.max(0, percentage));

  const fillColors: Record<BrutalProgressBarProps["status"], string> = {
    safe: "bg-sem-income",
    warning: "bg-brand-lime",
    critical: "bg-sem-expense",
  };

  return (
    <div
      className={cn(
        "w-full h-2.5 rounded-none border border-ink-primary bg-surface-canvas overflow-hidden flex",
        className
      )}
    >
      {boundedPercentage > 0 && (
        <div
          className={cn(
            "h-full rounded-none",
            fillColors[status],
            boundedPercentage < 100 && "border-r border-ink-primary"
          )}
          style={{ width: `${boundedPercentage}%` }}
        />
      )}
    </div>
  );
}
