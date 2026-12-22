import { type Category, type Transaction } from "@/db/db";
import { cn, formatIDR } from "@/lib/utils";

// ─── Format currency helper ───────────────────────────────────────────────────

function formatAmount(amount: number, type: Transaction["type"]): string {
  const formatted = formatIDR(amount);

  if (type === "income") return `+${formatted}`;
  if (type === "expense") return `-${formatted}`;
  return formatted;
}

// ─── TransactionItem Molecule ─────────────────────────────────────────────────
// Zero nested icon boxes: sharp 3px semantic bar + clean 2-line ledger typography.

interface TransactionItemProps {
  transaction: Transaction;
  categoryName?: string;
  onClick?: () => void;
}

const typeConfig = {
  income: {
    barColor: "bg-sem-income",
    amountColor: "text-sem-income",
    label: "Pemasukan",
  },
  expense: {
    barColor: "bg-sem-expense",
    amountColor: "text-sem-expense",
    label: "Pengeluaran",
  },
  transfer: {
    barColor: "bg-sem-transfer",
    amountColor: "text-sem-transfer",
    label: "Transfer",
  },
};

export function TransactionItem({
  transaction,
  categoryName,
  onClick,
}: TransactionItemProps) {
  const config = typeConfig[transaction.type];
  const displayCategory =
    transaction.type === "transfer" ? "Transfer" : categoryName || "Tanpa kategori";

  return (
    <div
      className={cn(
        "flex items-center gap-3 bg-surface-card px-3.5 py-3",
        onClick && "tactile-flat cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className={cn("w-[3px] self-stretch shrink-0 rounded-none", config.barColor)} />

      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-bold text-ink-primary truncate leading-snug">
          {transaction.description || config.label}
        </p>
        <p className="text-[11px] font-medium text-ink-muted truncate mt-0.5">
          {displayCategory}
        </p>
      </div>

      <div className="text-right shrink-0">
        <p className={cn("font-mono text-[13px] font-bold tabular-nums", config.amountColor)}>
          {formatAmount(transaction.amount, transaction.type)}
        </p>
      </div>
    </div>
  );
}

// ─── TransactionGroup Molecule ────────────────────────────────────────────────

interface TransactionGroupProps {
  label: string;
  items: Transaction[];
  categoryMap?: Map<string, Category>;
  onItemClick?: (tx: Transaction) => void;
}

export function TransactionGroup({
  label,
  items,
  categoryMap,
  onItemClick,
}: TransactionGroupProps) {
  return (
    <div className="flex flex-col">
      <div className="mb-1.5 px-0.5">
        <span className="text-[11px] font-semibold text-ink-muted">
          {label}
        </span>
      </div>

      <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
        {items.map((tx) => (
          <TransactionItem
            key={tx.id}
            transaction={tx}
            categoryName={tx.categoryId ? categoryMap?.get(tx.categoryId)?.name : undefined}
            onClick={onItemClick ? () => onItemClick(tx) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
