
import type { ParsedTransaction } from "@/types";
import { Check, X, Wallet, Tag, Edit3 } from "lucide-react";

interface TxConfirmCardProps {
  tx: ParsedTransaction;
  isApproved?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onEdit: () => void;
}

export function TxConfirmCard({ tx, isApproved, onConfirm, onCancel, onEdit }: TxConfirmCardProps) {
  const formatIDR = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  return (
    <div className="mt-3 w-full rounded-[8px] border-[1.5px] border-ink-primary bg-surface-canvas p-3.5 shadow-brutal-sm">
      <div className="border-b border-dashed border-divider pb-2.5 mb-3">
        <span
          className={`inline-block rounded-full border-[1.5px] border-ink-primary px-2.5 py-0.5 text-[11px] font-bold ${
            tx.type === "expense"
              ? "bg-sem-expense-surface text-sem-expense"
              : "bg-sem-income-surface text-sem-income"
          }`}
        >
          {tx.type === "expense" ? "Pengeluaran" : "Pemasukan"}
        </span>
        <h4 className="font-display text-sm font-bold text-ink-primary mt-1.5">
          {tx.description}
        </h4>
        <p className="font-mono text-lg font-bold text-ai-violet tabular-nums mt-0.5">
          {formatIDR(tx.amount)}
        </p>
      </div>

      <div className="space-y-1.5 text-xs font-medium text-ink-muted mb-3.5">
        <div className="flex items-center gap-2">
          <Wallet size={12} />
          <span>
            Sumber Dana:{" "}
            <b className="font-bold text-ink-primary">{tx.walletName}</b>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Tag size={12} />
          <span>
            Tanggal: <b className="font-bold text-ink-primary">{tx.date}</b>
          </span>
        </div>
      </div>

      {isApproved ? (
        <div className="flex items-center justify-center gap-1.5 rounded-[6px] border-[1.5px] border-ink-primary bg-sem-income-surface p-2 text-xs font-bold text-sem-income">
          <Check size={14} strokeWidth={3} /> TRANSAKSI BERHASIL DICATAT
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 flex items-center justify-center gap-1 rounded-[6px] border-[1.5px] border-ink-primary bg-sem-expense py-2 text-xs font-bold text-white tactile-sm cursor-pointer"
            >
              <X size={14} strokeWidth={3} /> Batal
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="flex-1 flex items-center justify-center gap-1 rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card py-2 text-xs font-bold text-ink-primary tactile-sm cursor-pointer"
            >
              <Edit3 size={14} strokeWidth={3} /> Edit
            </button>
          </div>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full flex items-center justify-center gap-1 rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime py-2.5 text-xs font-bold text-ink-primary tactile-sm cursor-pointer"
          >
            <Check size={14} strokeWidth={3} /> Setuju
          </button>
        </div>
      )}
    </div>
  );
}