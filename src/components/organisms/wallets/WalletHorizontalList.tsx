import { type Wallet as WalletType } from "@/db/db";
import { getColorToken } from "@/lib/colorMap";
import { cn, formatIDR } from "@/lib/utils";

export interface WalletHorizontalListProps {
  wallets: WalletType[];
  selectedWalletId?: string;
  onSelectWallet?: (walletId: string) => void;
  hideBalance?: boolean;
  onManageWallets?: () => void;
}

const MASKED_COMPACT = "Rp ••••••";

interface WalletBentoCardProps {
  wallet: WalletType;
  isPrimary: boolean;
  isSelected: boolean;
  hideBalance: boolean;
  sharePercent?: number | null;
  onSelect?: (walletId: string) => void;
  className?: string;
}

function WalletBentoCard({
  wallet,
  isPrimary,
  isSelected,
  hideBalance,
  sharePercent,
  onSelect,
  className,
}: WalletBentoCardProps) {
  const token = getColorToken(wallet.colorClass);
  const interactive = Boolean(onSelect);
  const displayBalance = hideBalance ? MASKED_COMPACT : formatIDR(wallet.balance);

  return (
    <button
      type="button"
      onClick={onSelect ? () => onSelect(wallet.id) : undefined}
      aria-pressed={interactive ? isSelected : undefined}
      className={cn(
        "flex flex-col justify-between rounded-[8px] text-left transition-all",
        interactive ? "cursor-pointer" : "cursor-default",
        isPrimary
          ? "border-[1.5px] border-ink-primary bg-surface-sand p-3.5 tactile-md"
          : "border border-ink-primary bg-surface-card px-3 py-2.5 tactile-flat",
        isSelected && "ring-2 ring-ink-primary ring-offset-2 ring-offset-surface-canvas",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-ink-primary"
            style={{ backgroundColor: token.accentHex }}
            aria-hidden="true"
          />
          <span
            className={cn(
              "truncate text-xs text-ink-primary",
              isPrimary ? "font-bold" : "font-semibold"
            )}
          >
            {wallet.name}
          </span>
        </div>

        {isPrimary && (
          <span
            className={cn(
              "shrink-0 rounded-[4px] border border-ink-primary px-1.5 py-0.5 text-[11px] font-semibold leading-none",
              isSelected
                ? "bg-surface-hero text-surface-card"
                : "bg-surface-card text-ink-primary"
            )}
          >
            {isSelected ? "Difilter" : "Utama"}
          </span>
        )}

        {!isPrimary && isSelected && (
          <span className="shrink-0 rounded-[4px] border border-ink-primary bg-surface-hero px-1.5 py-0.5 text-[11px] font-semibold leading-none text-surface-card">
            Difilter
          </span>
        )}
      </div>

      <div className={cn("w-full min-w-0", isPrimary ? "mt-3" : "mt-1.5")}>
        <p
          className={cn(
            "font-mono font-bold tabular-nums leading-tight truncate",
            isPrimary
              ? "text-[18px] text-ink-primary"
              : cn(
                  "text-[14px]",
                  wallet.balance < 0 ? "text-sem-expense" : "text-ink-primary"
                )
          )}
        >
          {displayBalance}
        </p>

        {isPrimary && (
          <p className="mt-1.5 text-[11px] font-medium text-ink-muted truncate">
            {hideBalance
              ? "Dompet utama"
              : sharePercent !== null && sharePercent !== undefined
                ? `${sharePercent}% total saldo`
                : "Dompet utama"}
          </p>
        )}
      </div>
    </button>
  );
}

export function WalletHorizontalList({
  wallets,
  selectedWalletId = "",
  onSelectWallet,
  hideBalance = false,
  onManageWallets,
}: WalletHorizontalListProps) {
  if (wallets.length === 0) return null;

  const totalPositiveBalance = wallets.reduce(
    (sum, w) => sum + (w.balance > 0 ? w.balance : 0),
    0
  );
  const primaryWallet = wallets.find((w) => w.isPrimary) ?? wallets[0];
  const secondaryWallets = wallets.filter((w) => w.id !== primaryWallet.id);
  const primaryShare =
    totalPositiveBalance > 0 && primaryWallet.balance > 0
      ? Math.round((primaryWallet.balance / totalPositiveBalance) * 100)
      : null;

  return (
    <section aria-label="Dompet saya">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="font-display text-[14px] font-bold text-ink-primary">
          Dompet saya
        </h2>
        {onManageWallets && (
          <button
            type="button"
            onClick={onManageWallets}
            className="text-xs font-semibold text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
          >
            Kelola
          </button>
        )}
      </div>

      {secondaryWallets.length === 0 && (
        <div className="px-4 pb-1">
          <WalletBentoCard
            wallet={primaryWallet}
            isPrimary
            isSelected={selectedWalletId === primaryWallet.id}
            hideBalance={hideBalance}
            sharePercent={primaryShare}
            onSelect={onSelectWallet}
            className="w-full"
          />
        </div>
      )}

      {secondaryWallets.length === 1 && (
        <div className="grid grid-cols-[1.35fr_1fr] gap-2.5 px-4 pb-1">
          <WalletBentoCard
            wallet={primaryWallet}
            isPrimary
            isSelected={selectedWalletId === primaryWallet.id}
            hideBalance={hideBalance}
            sharePercent={primaryShare}
            onSelect={onSelectWallet}
            className="h-full"
          />
          <WalletBentoCard
            wallet={secondaryWallets[0]}
            isPrimary={false}
            isSelected={selectedWalletId === secondaryWallets[0].id}
            hideBalance={hideBalance}
            onSelect={onSelectWallet}
            className="h-full"
          />
        </div>
      )}

      {secondaryWallets.length === 2 && (
        <div className="grid grid-cols-[1.35fr_1fr] gap-2.5 px-4 pb-1">
          <WalletBentoCard
            wallet={primaryWallet}
            isPrimary
            isSelected={selectedWalletId === primaryWallet.id}
            hideBalance={hideBalance}
            sharePercent={primaryShare}
            onSelect={onSelectWallet}
            className="h-full"
          />
          <div className="flex flex-col gap-2">
            {secondaryWallets.map((wallet) => (
              <WalletBentoCard
                key={wallet.id}
                wallet={wallet}
                isPrimary={false}
                isSelected={selectedWalletId === wallet.id}
                hideBalance={hideBalance}
                onSelect={onSelectWallet}
                className="flex-1"
              />
            ))}
          </div>
        </div>
      )}

      {secondaryWallets.length >= 3 && (
        <div className="flex gap-2.5 overflow-x-auto px-4 pt-1 pb-2 no-scrollbar">
          <WalletBentoCard
            wallet={primaryWallet}
            isPrimary
            isSelected={selectedWalletId === primaryWallet.id}
            hideBalance={hideBalance}
            sharePercent={primaryShare}
            onSelect={onSelectWallet}
            className="w-[188px] shrink-0"
          />
          {secondaryWallets.map((wallet) => (
            <WalletBentoCard
              key={wallet.id}
              wallet={wallet}
              isPrimary={false}
              isSelected={selectedWalletId === wallet.id}
              hideBalance={hideBalance}
              onSelect={onSelectWallet}
              className="w-[152px] shrink-0"
            />
          ))}
        </div>
      )}
    </section>
  );
}
