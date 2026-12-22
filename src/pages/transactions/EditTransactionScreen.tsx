import { ArrowDown, Trash2, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  BrutalButton,
  BrutalInput,
  ConfirmModal,
  SmallIconButton,
} from "@/components/atoms";
import {
  AmountInput,
  CategoryPicker,
  ItemDetails,
} from "@/components/organisms";
import { FormPageTemplate } from "@/components/templates";
import { getColorToken } from "@/lib/colorMap";
import { cn, formatIDR, formatRupiah, parseCurrency } from "@/lib/utils";
import type { Transaction } from "@/db/db";
import { useEditTransactionForm, type TxType } from "@/hooks/useEditTransactionForm";

// ─── Tab Config ───────────────────────────────────────────────────────────────

const TAB_CONFIG: {
  type: TxType;
  label: string;
  activeClass: string;
}[] = [
  {
    type: "expense",
    label: "Pengeluaran",
    activeClass: "bg-sem-expense text-surface-card",
  },
  {
    type: "income",
    label: "Pemasukan",
    activeClass: "bg-sem-income text-surface-card",
  },
  {
    type: "transfer",
    label: "Transfer",
    activeClass: "bg-sem-transfer text-surface-card",
  },
];

// ─── EditTransactionScreen ────────────────────────────────────────────────────

export function EditTransactionScreen() {
  const navigate = useNavigate();
  const form = useEditTransactionForm();

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  function buildWalletOptions(excludeId?: string, keepId?: string) {
    return form.wallets
      .filter((w) => (!w.isArchived || String(w.id) === keepId) && String(w.id) !== excludeId)
      .map((w) => ({
        value: String(w.id),
        label: w.isArchived ? `${w.name} (Arsip)` : w.name,
        sublabel: `Saldo: ${formatIDR(w.balance)}`,
        accentColor: getColorToken(w.colorClass).accentHex,
      }));
  }

  if (!form.transaction) {
    return (
      <div className="flex h-full items-center justify-center bg-surface-canvas">
        <p className="text-sm font-semibold text-ink-muted">Memuat...</p>
      </div>
    );
  }

  function getOldEffectOnWallet(tx: Transaction, wid: string): number {
    if (tx.type === "income" && tx.walletId === wid) return tx.amount;
    if (tx.type === "expense" && tx.walletId === wid) return -tx.amount;
    if (tx.type === "transfer") {
      let eff = 0;
      if (tx.fromWalletId === wid) eff -= tx.amount + (tx.transferFee ?? 0);
      if (tx.toWalletId === wid) eff += tx.amount;
      return eff;
    }
    return 0;
  }

  const amountNum = parseCurrency(form.amount);
  const feeNum = parseCurrency(form.transferFee);
  let overdraftWarning: { walletName: string; projected: number } | null = null;
  if (amountNum > 0) {
    if (form.activeType === "expense" && form.walletId) {
      const w = form.wallets.find((x) => String(x.id) === form.walletId);
      if (w) {
        const base = (w.balance ?? 0) - getOldEffectOnWallet(form.transaction, w.id);
        const projected = base - amountNum;
        if (projected < 0) overdraftWarning = { walletName: w.name, projected };
      }
    } else if (form.activeType === "transfer" && form.fromWalletId) {
      const fw = form.wallets.find((x) => String(x.id) === form.fromWalletId);
      if (fw) {
        const base = (fw.balance ?? 0) - getOldEffectOnWallet(form.transaction, fw.id);
        const projected = base - amountNum - feeNum;
        if (projected < 0) overdraftWarning = { walletName: fw.name, projected };
      }
    }
  }

  const fromWalletObj = form.wallets.find((w) => String(w.id) === form.fromWalletId);
  const toWalletObj = form.wallets.find((w) => String(w.id) === form.toWalletId);

  return (
    <>
      <FormPageTemplate
        title="Edit transaksi"
        onBack={goBack}
        headerAction={
          <SmallIconButton
            onClick={() => form.setDeleteOpen(true)}
            icon={Trash2}
            variant="rose"
            size="md"
            aria-label="Hapus transaksi"
          />
        }
        footer={
          <BrutalButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={form.handleSave}
            disabled={form.isLoading}
          >
            {form.isLoading ? "Menyimpan..." : "Simpan perubahan"}
          </BrutalButton>
        }
      >
        {/* ── 3-Tab Segmented Switch ─────────────────────────────────────────── */}
        <div className="px-4 pt-3">
          <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-1 grid grid-cols-3 gap-1">
            {TAB_CONFIG.map((tab) => {
              const isActive = form.activeType === tab.type;
              return (
                <button
                  key={tab.type}
                  type="button"
                  onClick={() => form.handleTypeChange(tab.type)}
                  className={cn(
                    "rounded-[6px] py-2 text-xs font-bold transition-colors cursor-pointer",
                    isActive
                      ? tab.activeClass
                      : "bg-transparent text-ink-muted hover:text-ink-primary"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Form Content ──────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
          <AmountInput
            amount={form.amount}
            onChange={(val: string) => form.setAmount(formatRupiah(val))}
            error={form.errors.amount}
            disabled={form.useItemDetails && form.activeType === "expense"}
          />

          {form.activeType === "expense" && (
            <ItemDetails
              useItemDetails={form.useItemDetails}
              onUseItemDetailsChange={form.setUseItemDetails}
              items={form.items}
              onItemsChange={form.setItems}
            />
          )}

          {form.activeType !== "transfer" ? (
            <>
              <BrutalInput
                id="edit-tx-date"
                label="Tanggal"
                type="date"
                value={form.date}
                onChange={(e) => form.setDate(e.target.value)}
                error={form.errors.date}
              />

              <BrutalInput
                id="edit-tx-description"
                label="Deskripsi"
                value={form.description}
                onChange={(e) => form.setDescription(e.target.value)}
                error={form.errors.description}
              />

              <CategoryPicker
                id="edit-tx-category"
                label="Kategori"
                placeholder="Pilih kategori..."
                value={form.categoryValue}
                selectedValueLabel={form.categoryLabel}
                searchable
                options={form.categories.map((c) => {
                  const IconComp =
                    (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[c.icon || "Tag"] ??
                    LucideIcons.Tag;
                  const tok = getColorToken(c.colorClass);
                  return {
                    value: c.id,
                    label: c.name,
                    prefix: (
                      <div
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-ink-primary",
                          tok.surfaceClass
                        )}
                      >
                        <IconComp size={14} strokeWidth={2.25} className={tok.inkClass} />
                      </div>
                    ),
                  };
                })}
                error={form.errors.category}
                onSelect={(val: string, label: string) => {
                  form.setCategoryValue(val);
                  form.setCategoryLabel(label);
                }}
              />

              <CategoryPicker
                id="edit-tx-wallet"
                label="Dompet"
                placeholder="Pilih dompet..."
                value={form.walletId}
                selectedValueLabel={form.walletLabel}
                valueHint={form.walletHint}
                accentColor={form.walletColor}
                options={buildWalletOptions(undefined, form.walletId)}
                error={form.errors.walletId}
                onSelect={(val: string, label: string, color?: string) => {
                  form.setWalletId(val);
                  form.setWalletLabel(label);
                  form.setWalletColor(color || "");
                  const opt = buildWalletOptions(undefined, form.walletId).find((o) => o.value === val);
                  form.setWalletHint(opt?.sublabel || "");
                }}
              />
            </>
          ) : (
            <>
              <div className="rounded-[8px] border border-ink-primary bg-surface-card p-3.5 flex flex-col gap-3">
                <CategoryPicker
                  id="edit-from-wallet"
                  variant="row"
                  label="Dari dompet"
                  placeholder="Pilih dompet asal..."
                  value={form.fromWalletId}
                  selectedValueLabel={form.fromWalletLabel}
                  valueHint={fromWalletObj ? formatIDR(fromWalletObj.balance) : undefined}
                  accentColor={form.fromWalletColor}
                  options={buildWalletOptions(form.toWalletId, form.fromWalletId)}
                  error={form.errors.fromWalletId}
                  onSelect={(val: string, label: string, color?: string) => {
                    form.setFromWalletId(val);
                    form.setFromWalletLabel(label);
                    form.setFromWalletColor(color || "");
                  }}
                />

                <div className="flex items-center gap-2 border-y border-divider py-1.5">
                  <ArrowDown size={14} strokeWidth={2.25} className="text-sem-transfer shrink-0" />
                  <span className="text-[11px] font-semibold text-sem-transfer">
                    Transfer ke
                  </span>
                </div>

                <CategoryPicker
                  id="edit-to-wallet"
                  variant="row"
                  label="Ke dompet"
                  placeholder="Pilih dompet tujuan..."
                  value={form.toWalletId}
                  selectedValueLabel={form.toWalletLabel}
                  valueHint={toWalletObj ? formatIDR(toWalletObj.balance) : undefined}
                  accentColor={form.toWalletColor}
                  options={buildWalletOptions(form.fromWalletId, form.toWalletId)}
                  error={form.errors.toWalletId}
                  onSelect={(val: string, label: string, color?: string) => {
                    form.setToWalletId(val);
                    form.setToWalletLabel(label);
                    form.setToWalletColor(color || "");
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <BrutalInput
                  id="edit-tx-date"
                  label="Tanggal"
                  type="date"
                  value={form.date}
                  onChange={(e) => form.setDate(e.target.value)}
                  error={form.errors.date}
                />

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="edit-tx-transfer-fee"
                    className="text-xs font-semibold text-ink-muted"
                  >
                    Biaya admin (opsional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-ink-muted select-none">
                      Rp
                    </span>
                    <input
                      id="edit-tx-transfer-fee"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={form.transferFee}
                      onChange={(e) => form.setTransferFee(formatRupiah(e.target.value))}
                      className="w-full rounded-[8px] border border-ink-primary bg-surface-card pl-9 pr-3 py-2.5 font-mono text-sm font-medium text-ink-primary tabular-nums placeholder:text-ink-muted/60 outline-none focus:border-[1.5px]"
                    />
                  </div>
                </div>
              </div>

              <BrutalInput
                id="edit-tx-description"
                label="Deskripsi"
                value={form.description}
                onChange={(e) => form.setDescription(e.target.value)}
                error={form.errors.description}
              />
            </>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="edit-tx-notes"
              className="text-xs font-semibold text-ink-muted"
            >
              Catatan (opsional)
            </label>
            <textarea
              id="edit-tx-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => form.setNotes(e.target.value)}
              className="w-full rounded-[8px] border border-ink-primary bg-surface-card px-3.5 py-2.5 text-sm font-medium text-ink-primary placeholder:text-ink-muted/60 outline-none resize-none focus:border-[1.5px]"
            />
          </div>

          {overdraftWarning && (
            <div className="flex overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card">
              <div className="w-[6px] shrink-0 bg-sem-expense" />
              <p className="px-3.5 py-3 text-xs font-semibold leading-snug text-ink-primary">
                Saldo {overdraftWarning.walletName} akan menjadi{" "}
                <span className="font-mono font-bold text-sem-expense tabular-nums">
                  {formatIDR(overdraftWarning.projected)}
                </span>
              </p>
            </div>
          )}
        </div>
      </FormPageTemplate>

      <ConfirmModal
        open={form.deleteOpen}
        title="Hapus transaksi"
        message={`Yakin ingin menghapus transaksi "${form.transaction.description}"? Saldo dompet akan dikembalikan secara otomatis.`}
        confirmLabel="Ya, hapus"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={form.handleDeleteConfirm}
        onCancel={() => form.setDeleteOpen(false)}
      />
    </>
  );
}
