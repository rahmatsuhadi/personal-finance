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

interface WalletCardProps {
  wallet: Wallet;
  compact?: boolean;
  onClick?: () => void;
}

export function WalletCard({ wallet, compact = false, onClick }: WalletCardProps) {
  const token = getColorToken(wallet.colorClass);

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3 shadow-brutal-sm",
          onClick && "tactile-sm cursor-pointer"
        )}
        onClick={onClick}
      >
        <div className={cn("w-1.5 self-stretch rounded-full shrink-0", token.swatchClass)} />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-ink-muted truncate">
            {wallet.name}
          </p>
          <p className="font-mono text-sm font-bold text-ink-primary tabular-nums truncate">
            {formatBalance(wallet.balance, wallet.currency)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex gap-3 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-4 shadow-brutal-md",
        onClick && "tactile-md cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className={cn("w-1.5 self-stretch rounded-full shrink-0", token.swatchClass)} />
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex flex-col items-start gap-1 min-w-0">
            <span
              className={cn(
                "inline-block rounded-full px-2 py-0.5 text-[11px] font-bold",
                token.surfaceClass,
                token.inkClass
              )}
            >
              Dompet
            </span>
            <h3 className="font-display text-base font-bold text-ink-primary truncate w-full">
              {wallet.name}
            </h3>
          </div>
        </div>

        {/* Balance */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
            Saldo
          </span>
          <p className="font-mono text-xl font-bold text-ink-primary leading-tight tabular-nums truncate">
            {formatBalance(wallet.balance, wallet.currency)}
          </p>
        </div>
      </div>
    </div>
  );
}
