import { cn } from "@/lib/utils";

export interface ProfileCardProps {
  name: string;
  billingStartDay?: number;
  onLogout: () => void;
  className?: string;
}

export function ProfileCard({
  name,
  billingStartDay,
  onLogout,
  className,
}: ProfileCardProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const subtitle =
    billingStartDay != null
      ? `Siklus mulai tanggal ${billingStartDay}`
      : "Data lokal, perangkat ini";

  return (
    <div className={cn("px-4", className)}>
      <div className="flex items-center justify-between gap-3 rounded-[8px] border-2 border-ink-primary bg-surface-hero p-4 text-surface-card shadow-brutal-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime font-display text-[18px] font-bold text-ink-primary">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="font-display text-[18px] font-bold text-surface-card leading-tight truncate">
              {name}
            </p>
            <p className="text-xs font-medium text-ink-on-dark-muted leading-tight mt-0.5 truncate">
              {subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          aria-label="Reset profil"
          className="shrink-0 rounded-[8px] border border-ink-primary bg-surface-card px-3 py-1.5 text-xs font-bold text-sem-expense tactile-flat cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
