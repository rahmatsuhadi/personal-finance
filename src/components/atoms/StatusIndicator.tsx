import { cn } from "@/lib/utils";

export interface StatusIndicatorProps {
  status: "success" | "warning" | "error" | "info" | "offline" | "idle" | "syncing";
  pulse?: boolean;
  label?: string;
  className?: string;
}

export function StatusIndicator({
  status,
  pulse = false,
  label,
  className,
}: StatusIndicatorProps) {
  const dotColors = {
    success: "bg-sem-income",
    warning: "bg-[#D97706]",
    error: "bg-sem-expense",
    info: "bg-sem-transfer",
    offline: "bg-ink-muted/40",
    idle: "bg-brand-lime",
    syncing: "bg-[#D97706]",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "h-2.5 w-2.5 rounded-full border-[1.5px] border-ink-primary shrink-0",
          dotColors[status],
          pulse || status === "syncing" ? "animate-pulse" : ""
        )}
      />
      {label && (
        <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
          {label}
        </span>
      )}
    </div>
  );
}
