import { formatIDR } from "@/lib/utils";

export interface TotalBalanceCardProps {
  balance: number;
}

export function TotalBalanceCard({ balance }: TotalBalanceCardProps) {
  return (
    <div className="px-4 pt-3">
      <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime p-4 shadow-brutal-md">
        <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-ink-primary/70 mb-1">
          Total Saldo Semua Dompet
        </p>
        <p className="font-display text-3xl font-bold text-ink-primary leading-none tabular-nums">
          {formatIDR(balance)}
        </p>
      </div>
    </div>
  );
}
