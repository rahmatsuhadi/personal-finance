import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Pencil, Trash2 } from "lucide-react";

import { BrutalButton, BrutalBadge, ConfirmModal } from "@/components/atoms";
import { FormPageTemplate } from "@/components/templates";
import { cn, formatIDR } from "@/lib/utils";
import { db, type Transaction } from "@/db/db";
import { useWallets } from "@/hooks/useWallets";
import { useTransactions } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return format(new Date(y, m - 1, d), "EEEE, d MMMM yyyy", { locale: idLocale });
}

function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return format(new Date(y, m - 1, d), "d MMM yyyy", { locale: idLocale });
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <span className="text-xs font-medium text-ink-muted shrink-0">
        {label}
      </span>
      <span
        className={cn(
          "text-sm font-semibold text-ink-primary text-right flex-1 min-w-0 break-words",
          mono && "font-mono tabular-nums"
        )}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Type Config ──────────────────────────────────────────────────────────────

const TYPE_META = {
  income: {
    label: "Pemasukan",
    amountPrefix: "+",
    badgeVariant: "income" as const,
  },
  expense: {
    label: "Pengeluaran",
    amountPrefix: "-",
    badgeVariant: "expense" as const,
  },
  transfer: {
    label: "Transfer",
    amountPrefix: "",
    badgeVariant: "transfer" as const,
  },
};

// ─── TransactionDetailScreen ──────────────────────────────────────────────────

export function TransactionDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { allWallets } = useWallets();
  const { removeTransaction } = useTransactions();
  const { getCategoryName } = useCategories();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [transaction, setTransaction] = useState<Transaction | null>(null);

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  useEffect(() => {
    if (id) {
      db.transactions.get(id).then((tx) => {
        if (tx) setTransaction(tx);
        else if (window.history.length > 1) navigate(-1);
        else navigate("/");
      });
    }
  }, [id, navigate]);

  if (!transaction) {
    return (
      <div className="flex h-full items-center justify-center bg-surface-canvas">
        <p className="text-sm font-semibold text-ink-muted">Memuat...</p>
      </div>
    );
  }

  const meta = TYPE_META[transaction.type];
  const itemsTotal = transaction.items
    ? transaction.items.reduce((sum, item) => sum + item.price, 0)
    : 0;

  function getWalletName(wid?: string): string {
    if (!wid) return "—";
    const found = allWallets.find((w) => w.id === wid);
    if (!found) return "Dompet terhapus";
    return found.isArchived ? `${found.name} (Arsip)` : found.name;
  }

  function handleEdit() {
    navigate(`/transaction/edit/${transaction!.id}`);
  }

  async function handleDeleteConfirm() {
    await removeTransaction(transaction!.id);
    setDeleteOpen(false);
    goBack();
  }

  return (
    <>
      <FormPageTemplate
        title="Detail transaksi"
        onBack={goBack}
        footer={
          <div className="flex gap-2.5">
            <BrutalButton
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={handleEdit}
            >
              <Pencil size={15} strokeWidth={2.25} />
              Edit
            </BrutalButton>
            <BrutalButton
              variant="danger"
              size="md"
              className="flex-1"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={15} strokeWidth={2.25} />
              Hapus
            </BrutalButton>
          </div>
        }
      >
        <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
          {/* ── 2-Band Receipt Hero Anchor ───────────────────────────────────── */}
          <div className="overflow-hidden rounded-[8px] border-2 border-ink-primary shadow-brutal-lg">
            <div className="relative overflow-hidden bg-surface-hero px-4 py-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 bg-surface-hero-facet"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-14 w-14 bg-surface-hero-pine"
              />
              <div className="relative flex items-center justify-between gap-3">
                <BrutalBadge variant={meta.badgeVariant}>
                  {meta.label}
                </BrutalBadge>
              </div>
              <p className="relative mt-3 font-mono text-[28px] font-bold leading-tight text-surface-card tabular-nums">
                {meta.amountPrefix}
                {formatIDR(transaction.amount)}
              </p>
              {transaction.type === "transfer" && (transaction.transferFee ?? 0) > 0 && (
                <p className="relative mt-1 font-mono text-[11px] font-medium text-ink-on-dark-muted tabular-nums">
                  Biaya admin {formatIDR(transaction.transferFee!)}
                </p>
              )}
            </div>

            <div className="flex items-baseline justify-between gap-3 border-t-[1.5px] border-ink-primary bg-surface-card px-4 py-3">
              <p className="min-w-0 flex-1 text-sm font-bold leading-snug text-ink-primary break-words">
                {transaction.description || "Tanpa deskripsi"}
              </p>
              <span className="shrink-0 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                {formatShortDate(transaction.date)}
              </span>
            </div>
          </div>

          {/* ── Key-Value Ledger Card ────────────────────────────────────────── */}
          <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
            <DetailRow label="Tanggal" value={formatDate(transaction.date)} />
            {transaction.type !== "transfer" ? (
              <>
                <DetailRow label="Dompet" value={getWalletName(transaction.walletId)} />
                <DetailRow
                  label="Kategori"
                  value={getCategoryName(transaction.categoryId, transaction.type)}
                />
              </>
            ) : (
              <>
                <DetailRow
                  label="Dari dompet"
                  value={getWalletName(transaction.fromWalletId)}
                />
                <DetailRow
                  label="Ke dompet"
                  value={getWalletName(transaction.toWalletId)}
                />
                {(transaction.transferFee ?? 0) > 0 && (
                  <DetailRow
                    label="Biaya admin"
                    value={formatIDR(transaction.transferFee!)}
                    mono
                  />
                )}
              </>
            )}
            {transaction.notes && <DetailRow label="Catatan" value={transaction.notes} />}
          </div>

          {/* ── Itemized Receipt Card ────────────────────────────────────────── */}
          {transaction.items && transaction.items.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-ink-primary">
                  Rincian barang
                </h2>
                <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                  {transaction.items.length} item
                </span>
              </div>
              <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
                {transaction.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-ink-primary min-w-0 break-words">
                      {item.name}
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink-primary tabular-nums shrink-0">
                      {formatIDR(item.price)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 bg-surface-sand px-4 py-3">
                  <span className="text-sm font-bold text-ink-primary">
                    Total rincian
                  </span>
                  <span className="font-mono text-sm font-bold text-ink-primary tabular-nums shrink-0">
                    {formatIDR(itemsTotal)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </FormPageTemplate>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        open={deleteOpen}
        title="Hapus transaksi"
        message={`Yakin ingin menghapus transaksi "${transaction.description}"? Saldo dompet akan dikembalikan secara otomatis.`}
        confirmLabel="Ya, hapus"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}
