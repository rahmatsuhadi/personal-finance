import { ScanLine, ArrowDown, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useNavigate } from "react-router-dom";

import { BrutalButton, BrutalInput } from "@/components/atoms";
import {
  AmountInput,
  CategoryPicker,
  ItemDetails,
} from "@/components/organisms";
import { ScannerOverlay } from "@/components/molecules";
import { FormPageTemplate } from "@/components/templates";
import { getAiConfig } from "@/lib/aiConfig";
import { getColorToken } from "@/lib/colorMap";
import { cn, formatIDR, formatRupiah, parseCurrency } from "@/lib/utils";
import { useAddTransactionForm, type TxType } from "@/hooks/useAddTransactionForm";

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

// ─── AddTransactionScreen ─────────────────────────────────────────────────────

export function AddTransactionScreen() {
  const form = useAddTransactionForm();
  const navigate = useNavigate();
  const aiConfig = getAiConfig();
  const isScannerAvailable = aiConfig.enabled && Boolean(aiConfig.apiKey.trim());

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));
  const activeTab = TAB_CONFIG.find((t) => t.type === form.activeType) || TAB_CONFIG[0];

  const amountNum = parseCurrency(form.amount);
  const feeNum = parseCurrency(form.transferFee);
  let overdraftWarning: { walletName: string; projected: number } | null = null;
  if (amountNum > 0) {
    if (form.activeType === "expense" && form.walletId) {
      const w = form.wallets.find((x) => String(x.id) === form.walletId);
      if (w) {
        const projected = (w.balance ?? 0) - amountNum;
        if (projected < 0) overdraftWarning = { walletName: w.name, projected };
      }
    } else if (form.activeType === "transfer" && form.fromWalletId) {
      const fw = form.wallets.find((x) => String(x.id) === form.fromWalletId);
      if (fw) {
        const projected = (fw.balance ?? 0) - amountNum - feeNum;
        if (projected < 0) overdraftWarning = { walletName: fw.name, projected };
      }
    }
  }

  function buildWalletOptions(excludeId?: string) {
    return form.wallets
      .filter((w) => String(w.id) !== excludeId)
      .map((w) => ({
        value: String(w.id),
        label: w.name,
        sublabel: `Saldo: ${formatIDR(w.balance)}`,
        accentColor: getColorToken(w.colorClass).accentHex,
      }));
  }

  const fromWalletObj = form.wallets.find((w) => String(w.id) === form.fromWalletId);
  const toWalletObj = form.wallets.find((w) => String(w.id) === form.toWalletId);

  async function handleSave() {
    const ok = await form.handleSubmit();
    if (ok) goBack();
  }

  return (
    <>
      <FormPageTemplate
        title="Tambah transaksi"
        onBack={goBack}
        headerAction={
          isScannerAvailable ? (
            <button
              type="button"
              onClick={() => form.setScannerOpen(true)}
              className="rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime px-2.5 h-9 text-xs font-bold text-ink-primary tactile-sm inline-flex items-center gap-1.5 cursor-pointer"
              aria-label="Scan struk"
            >
              <ScanLine size={15} strokeWidth={2.25} />
              <span>Scan struk</span>
            </button>
          ) : undefined
        }
        footer={
          <BrutalButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSave}
            disabled={form.isLoading}
          >
            {form.isLoading
              ? "Menyimpan..."
              : `Simpan ${activeTab.label.toLowerCase()}`}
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
                id="tx-date"
                label="Tanggal"
                type="date"
                value={form.date}
                onChange={(e) => form.setDate(e.target.value)}
                error={form.errors.date}
              />

              <BrutalInput
                id="tx-description"
                label="Deskripsi"
                placeholder="cth. Makan siang, gaji bulan ini..."
                value={form.description}
                onChange={(e) => form.setDescription(e.target.value)}
                error={form.errors.description}
              />

              <CategoryPicker
                id="tx-category"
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
                id="tx-wallet"
                label="Dompet"
                placeholder="Pilih dompet..."
                value={form.walletId}
                selectedValueLabel={form.walletLabel}
                valueHint={form.walletHint}
                accentColor={form.walletColor}
                options={buildWalletOptions()}
                error={form.errors.walletId}
                onSelect={(val: string, label: string, color?: string) => {
                  form.setWalletId(val);
                  form.setWalletLabel(label);
                  form.setWalletColor(color || "");
                  const opt = buildWalletOptions().find((o) => o.value === val);
                  form.setWalletHint(opt?.sublabel || "");
                }}
              />
            </>
          ) : (
            <>
              <div className="rounded-[8px] border border-ink-primary bg-surface-card p-3.5 flex flex-col gap-3">
                <CategoryPicker
                  id="tx-from-wallet"
                  variant="row"
                  label="Dari dompet"
                  placeholder="Pilih dompet asal..."
                  value={form.fromWalletId}
                  selectedValueLabel={form.fromWalletLabel}
                  valueHint={fromWalletObj ? formatIDR(fromWalletObj.balance) : undefined}
                  accentColor={form.fromWalletColor}
                  options={buildWalletOptions(form.toWalletId)}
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
                  id="tx-to-wallet"
                  variant="row"
                  label="Ke dompet"
                  placeholder="Pilih dompet tujuan..."
                  value={form.toWalletId}
                  selectedValueLabel={form.toWalletLabel}
                  valueHint={toWalletObj ? formatIDR(toWalletObj.balance) : undefined}
                  accentColor={form.toWalletColor}
                  options={buildWalletOptions(form.fromWalletId)}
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
                  id="tx-date"
                  label="Tanggal"
                  type="date"
                  value={form.date}
                  onChange={(e) => form.setDate(e.target.value)}
                  error={form.errors.date}
                />

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="tx-transfer-fee"
                    className="text-xs font-semibold text-ink-muted"
                  >
                    Biaya admin (opsional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-ink-muted select-none">
                      Rp
                    </span>
                    <input
                      id="tx-transfer-fee"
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
                id="tx-description"
                label="Deskripsi"
                placeholder="cth. Top up bulanan GoPay..."
                value={form.description}
                onChange={(e) => form.setDescription(e.target.value)}
                error={form.errors.description}
              />
            </>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tx-notes"
              className="text-xs font-semibold text-ink-muted"
            >
              Catatan (opsional)
            </label>
            <textarea
              id="tx-notes"
              rows={3}
              placeholder="Tulis catatan tambahan..."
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

      {form.scannerOpen && (
        <ScannerOverlay
          onClose={() => form.setScannerOpen(false)}
          onResult={form.handleScanResult}
          localCategories={form.categories.map((c) => c.name).join(",")}
        />
      )}
    </>
  );
}
