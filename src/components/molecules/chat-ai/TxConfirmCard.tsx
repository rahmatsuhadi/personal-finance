import type { ParsedTransaction } from "@/types";
import { Check, X, Edit3 } from "lucide-react";

interface TxConfirmCardProps {
  tx: ParsedTransaction;
  isApproved?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onEdit: () => void;
}

export function TxConfirmCard({
  tx,
  isApproved,
  onConfirm,
  onCancel,
  onEdit,
}: TxConfirmCardProps) {
  const isExpense = tx.type === "expense";

  const formatIDR = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Math.abs(n));

  return (
    <div className="mt-2.5 w-full overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card">
      {/* Top Band: Deep Forest Hero */}
      <div className="bg-surface-hero px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-ink-on-dark-muted">
            <span
              className={`h-2 w-2 shrink-0 rounded-none ${
                isExpense ? "bg-sem-expense" : "bg-sem-income"
              }`}
              aria-hidden="true"
            />
            <span className="truncate">
              {isApproved ? "Transaksi berhasil dicatat" : "Konfirmasi transaksi"}
            </span>
          </span>
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-on-dark-muted">
            {tx.date}
          </span>
        </div>

        <p className="mt-1 font-mono text-[18px] font-bold leading-tight tabular-nums text-surface-card">
          {isExpense ? "-" : "+"}
          {formatIDR(tx.amount)}
        </p>

        <p className="mt-0.5 truncate text-[12px] font-medium text-ink-on-dark-muted">
          {tx.description}
        </p>
      </div>

      {/* Bottom Band: Key-Value Details */}
      <div className="divide-y divide-divider px-3.5">
        <div className="flex items-center justify-between gap-3 py-2 text-[12px]">
          <span className="text-ink-muted">Jenis</span>
          <span
            className={`font-bold ${
              isExpense ? "text-sem-expense" : "text-sem-income"
            }`}
          >
            {isExpense ? "Pengeluaran" : "Pemasukan"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-2 text-[12px]">
          <span className="text-ink-muted">Dompet</span>
          <span className="truncate font-bold text-ink-primary">
            {tx.walletName}
          </span>
        </div>

        {tx.category && (
          <div className="flex items-center justify-between gap-3 py-2 text-[12px]">
            <span className="text-ink-muted">Kategori</span>
            <span className="truncate font-bold text-ink-primary">
              {tx.category}
            </span>
          </div>
        )}
      </div>

      {/* Action Footer or Approved Strip */}
      {isApproved ? (
        <div className="flex items-center justify-center gap-1.5 border-t border-ink-primary bg-sem-income px-3.5 py-2 text-[11px] font-bold text-surface-card">
          <Check size={13} strokeWidth={2.5} />
          <span>Transaksi berhasil dicatat</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2 border-t border-divider bg-surface-card p-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-ink-primary bg-surface-card px-3 py-2 text-[12px] font-bold text-sem-expense tactile-flat"
            >
              <X size={13} strokeWidth={2.5} />
              <span>Batal</span>
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-ink-primary bg-surface-card px-3 py-2 text-[12px] font-bold text-ink-primary tactile-flat"
            >
              <Edit3 size={13} strokeWidth={2.25} />
              <span>Edit</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onConfirm}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime px-3 py-2.5 text-[12px] font-bold text-ink-primary tactile-sm"
          >
            <Check size={14} strokeWidth={2.5} />
            <span>Setuju</span>
          </button>
        </div>
      )}
    </div>
  );
}
