import { type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── AppHeader Atom ───────────────────────────────────────────────────────────
// Used on stack/child screens (not tab screens). Includes safe-top padding.

interface AppHeaderProps {
  title: string;
  onBack?: () => void;
  action?: ReactNode;
  /** @deprecated Unified canvas header is enforced; this prop is ignored. */
  bgColor?: string;
  className?: string;
}

export function AppHeader({
  title,
  onBack,
  action,
  className,
}: AppHeaderProps) {
  return (
    <div
      className={cn(
        "shrink-0 sticky top-0 z-40 flex items-center gap-3 border-b-[1.5px] border-ink-primary bg-surface-canvas px-4",
        "pt-[calc(var(--safe-top)+12px)] pb-3 text-ink-primary",
        className
      )}
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px]",
            "border-[1.5px] border-ink-primary bg-surface-card text-ink-primary",
            "tactile-flat cursor-pointer"
          )}
          aria-label="Kembali"
        >
          <ArrowLeft size={18} strokeWidth={2.25} />
        </button>
      )}

      <h1 className="flex-1 font-display text-[18px] font-bold tracking-tight truncate text-ink-primary">
        {title}
      </h1>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
