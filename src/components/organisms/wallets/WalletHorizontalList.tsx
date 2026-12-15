import { type Wallet as WalletType } from "@/db/db";
import { WalletCard } from "@/components/molecules";
import { Wallet } from "lucide-react";

export interface WalletHorizontalListProps {
  wallets: WalletType[];
}

export function WalletHorizontalList({ wallets }: WalletHorizontalListProps) {
  if (wallets.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 px-4 pt-4 pb-2">
        <Wallet size={14} strokeWidth={2.5} className="text-ink-muted" />
        <span className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
          Dompet Saya
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto px-4 pb-2 no-scrollbar">
        {wallets.map((wallet) => (
          <div key={wallet.id} className="w-48 shrink-0">
            <WalletCard wallet={wallet} compact />
          </div>
        ))}
      </div>
    </div>
  );
}
