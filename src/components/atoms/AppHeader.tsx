import { type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── AppHeader Atom ───────────────────────────────────────────────────────────
// Used on ALL stack/child screens (not tab screens). Must be placed at top of JSX.
// Has safe-top padding built-in — no need to add it on the parent.

interface AppHeaderProps {
  title: string;
  onBack?: () => void;
  action?: ReactNode;
  /** @deprecated Unified white header is enforced; this prop is ignored. */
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
        "sticky top-0 z-50 flex items-center gap-3 border-b-[1.5px] border-ink-primary bg-surface-card px-4",
        "pt-[calc(var(--safe-top)+12px)] pb-3 text-ink-primary",
        className
      )}
    >
      {/* Back Button */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px]",
            "border-[1.5px] border-ink-primary bg-surface-card text-ink-primary",
            "tactile-sm cursor-pointer"
          )}
          aria-label="Kembali"
        >
          <ArrowLeft size={18} strokeWidth={2.5} />
        </button>
      )}

      {/* Title */}
      <h1 className="flex-1 font-display text-base font-bold tracking-tight truncate text-ink-primary">
        {title}
      </h1>

      {/* Optional right action */}
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
