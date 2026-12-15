import { LogOut } from "lucide-react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { cn } from "@/lib/utils";

export interface ProfileCardProps {
  name: string;
  onLogout: () => void;
  className?: string;
}

export function ProfileCard({ name, onLogout, className }: ProfileCardProps) {
  return (
    <div className={cn("px-4", className)}>
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted mb-2.5">
        Profil Pengguna
      </p>
      <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-4 shadow-brutal-md">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime shadow-brutal-sm font-display text-xl font-bold text-ink-primary">
            {name?.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
              Nama
            </p>
            <p className="font-display text-lg font-bold text-ink-primary truncate">{name}</p>
          </div>
        </div>
        <div className="mt-4 pt-3.5 border-t border-divider">
          <BrutalButton
            variant="danger"
            size="sm"
            onClick={onLogout}
            className="flex items-center gap-2"
          >
            <LogOut size={14} strokeWidth={2.5} />
            Reset Profil
          </BrutalButton>
        </div>
      </div>
    </div>
  );
}
