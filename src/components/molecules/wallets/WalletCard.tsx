import type { ReactNode } from "react";
import { type Wallet } from "@/db/db";
import { getColorToken } from "@/lib/colorMap";
import { cn } from "@/lib/utils";

// ─── Format currency helper ───────────────────────────────────────────────────

function formatBalance(amount: number, currency: "IDR" | "USD"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// ─── WalletCard Molecule ──────────────────────────────────────────────────────

export interface WalletCardProps {
  wallet: Wallet;
  compact?: boolean;
  variant?: "card" | "row";
  actions?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function WalletCard({
  wallet,
  compact = false,
  variant = "card",
  actions,
  onClick,
  className,
}: WalletCardProps) {
  const token = getColorToken(wallet.colorClass);

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-stretch overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card",
          onClick && "tactile-flat cursor-pointer",
          className
        )}
        onClick={onClick}
      >
        <div
          className="w-1 shrink-0 rounded-none"
          style={{ backgroundColor: token.accentHex }}
        />
        <div className="flex-1 min-w-0 px-3 py-2.5">
          <p className="text-xs font-semibold text-ink-muted truncate">
            {wallet.name}
          </p>
          <p className="font-mono text-sm font-bold text-ink-primary tabular-nums truncate mt-0.5">
            {formatBalance(wallet.balance, wallet.currency)}
          </p>
        </div>
      </div>
    );
  }

  if (variant === "row") {
    return (
      <div
        className={cn(
          "flex items-center gap-3 px-3.5 py-3 bg-surface-card",
          onClick && "tactile-flat cursor-pointer",
          className
        )}
        onClick={onClick}
      >
        <div
          className="w-1 self-stretch shrink-0 rounded-none"
          style={{ backgroundColor: token.accentHex }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <p className="font-display text-sm font-bold text-ink-primary leading-tight truncate">
              {wallet.name}
            </p>
            {wallet.isPrimary && (
              <span className="shrink-0 rounded-[4px] border border-ink-primary bg-surface-sand px-1.5 py-0.5 text-[11px] font-semibold leading-none text-ink-primary">
                Utama
              </span>
            )}
          </div>
          <p className="font-mono text-xs font-semibold text-ink-muted tabular-nums truncate mt-0.5">
            {formatBalance(wallet.balance, wallet.currency)}
          </p>
        </div>
        {actions && (
          <div className="flex items-center gap-1.5 shrink-0">{actions}</div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-[8px] border border-ink-primary bg-surface-card px-3.5 py-3",
        onClick && "tactile-flat cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      <div
        className="w-1 self-stretch shrink-0 rounded-none"
        style={{ backgroundColor: token.accentHex }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <p className="font-display text-sm font-bold text-ink-primary leading-tight truncate">
            {wallet.name}
          </p>
          {wallet.isPrimary && (
            <span className="shrink-0 rounded-[4px] border border-ink-primary bg-surface-sand px-1.5 py-0.5 text-[11px] font-semibold leading-none text-ink-primary">
              Utama
            </span>
          )}
        </div>
        <p className="font-mono text-sm font-bold text-ink-primary tabular-nums truncate mt-0.5">
          {formatBalance(wallet.balance, wallet.currency)}
        </p>
      </div>
      {actions && (
        <div className="flex items-center gap-1.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}
