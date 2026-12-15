import { type Category, type Transaction } from "@/db/db";
import { cn, formatIDR } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from "lucide-react";

// ─── Format currency helper ───────────────────────────────────────────────────

function formatAmount(amount: number, type: Transaction["type"]): string {
  const formatted = formatIDR(amount);

  if (type === "income") return `+${formatted}`;
  if (type === "expense") return `-${formatted}`;
  return formatted;
}

// ─── TransactionItem Molecule ─────────────────────────────────────────────────

interface TransactionItemProps {
  transaction: Transaction;
  categoryName?: string;
  onClick?: () => void;
}

const typeConfig = {
  income: {
    icon: ArrowDownLeft,
    iconBg: "bg-sem-income-surface text-sem-income",
    amountColor: "text-sem-income",
    label: "Pemasukan",
  },
  expense: {
    icon: ArrowUpRight,
    iconBg: "bg-sem-expense-surface text-sem-expense",
    amountColor: "text-sem-expense",
    label: "Pengeluaran",
  },
  transfer: {
    icon: ArrowLeftRight,
    iconBg: "bg-sem-transfer-surface text-sem-transfer",
    amountColor: "text-sem-transfer",
    label: "Transfer",
  },
};

export function TransactionItem({ transaction, categoryName, onClick }: TransactionItemProps) {
  const config = typeConfig[transaction.type];
  const Icon = config.icon;
  const displayCategory =
    transaction.type === "transfer" ? "Transfer" : categoryName || "Tanpa Kategori";

  return (
    <div
      className={cn(
        "flex items-center gap-3 bg-surface-card px-3.5 py-3",
        onClick && "tactile-flat cursor-pointer"
      )}
      onClick={onClick}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary",
          config.iconBg
        )}
      >
        <Icon size={16} strokeWidth={2.5} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-ink-primary truncate">
          {transaction.description || config.label}
        </p>
        <p className="text-xs font-medium text-ink-muted truncate">
          {displayCategory}
        </p>
      </div>

      {/* Amount */}
      <div className="text-right shrink-0">
        <p className={cn("font-mono text-sm font-bold tabular-nums", config.amountColor)}>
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
      {/* Date label */}
      <div className="mb-2 px-0.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-muted">
          {label}
        </span>
      </div>

      {/* Items */}
      <div className="overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card shadow-brutal-md divide-y divide-divider">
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
