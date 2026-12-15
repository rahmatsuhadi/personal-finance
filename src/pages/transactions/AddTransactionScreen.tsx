import { Maximize, TrendingUp, TrendingDown, ArrowLeftRight, AlertTriangle, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";

import { useNavigate } from "react-router-dom";
import { BrutalButton, BrutalInput } from "@/components/atoms";
import { 
  AmountInput, 
  CategoryPicker, 
  ItemDetails 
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
  icon: typeof TrendingUp;
  activeColor: string;
}[] = [
  {
    type: "income",
    label: "Pemasukan",
    icon: TrendingUp,
    activeColor: "bg-sem-income-surface text-sem-income",
  },
  {
    type: "expense",
    label: "Pengeluaran",
    icon: TrendingDown,
    activeColor: "bg-sem-expense-surface text-sem-expense",
  },
  {
    type: "transfer",
    label: "Transfer",
    icon: ArrowLeftRight,
    activeColor: "bg-sem-transfer-surface text-sem-transfer",
  },
];

// ─── AddTransactionScreen ─────────────────────────────────────────────────────

export function AddTransactionScreen() {
  const form = useAddTransactionForm();
  const navigate = useNavigate();
  const aiConfig = getAiConfig();
  const isScannerAvailable = aiConfig.enabled && Boolean(aiConfig.apiKey.trim());
  
  const activeTab = TAB_CONFIG.find((t) => t.type === form.activeType) || TAB_CONFIG[1];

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

  return (
    <FormPageTemplate
      title="Tambah Transaksi"
      onBack={() => navigate(-1)}
      headerAction={
        isScannerAvailable ? (
          <button
            type="button"
            onClick={() => form.setScannerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary tactile-sm cursor-pointer"
            aria-label="Buka scanner AI"
          >
            <Maximize size={18} strokeWidth={2.5} />
          </button>
        ) : undefined
      }
    >
      {/* ── Type Tabs ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-2 px-4 pt-3">
        {TAB_CONFIG.map((tab) => {
          const Icon = tab.icon;
          const isActive = form.activeType === tab.type;
          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => form.handleTypeChange(tab.type)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-[11px] font-bold tactile-sm cursor-pointer",
                isActive ? tab.activeColor : "bg-surface-card text-ink-muted"
              )}
            >
              <Icon size={16} strokeWidth={2.5} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Form Content ────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 px-4 pt-4 pb-32">
        <BrutalInput
          label="Tanggal"
          type="date"
          value={form.date}
          onChange={(e) => form.setDate(e.target.value)}
          error={form.errors.date}
        />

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

        <BrutalInput
          label="Deskripsi"
          placeholder="cth. Makan siang, Gaji bulan ini..."
          value={form.description}
          onChange={(e) => form.setDescription(e.target.value)}
          error={form.errors.description}
        />

        {form.activeType !== "transfer" ? (
          <>
            <CategoryPicker
              id="tx-category"
              label="Kategori"
              placeholder="Ketuk untuk pilih kategori..."
              value={form.categoryValue}
              selectedValueLabel={form.categoryLabel}
              options={form.categories.map((c) => {
                const IconComp =
                  (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[c.icon || "Tag"] ??
                  LucideIcons.Tag;
                const tok = getColorToken(c.colorClass);
                return {
                  value: c.id,
                  label: c.name,
                  prefix: (
                    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary", tok.surfaceClass)}>
                      <IconComp size={14} strokeWidth={2.5} className={tok.inkClass} />
                    </div>
                  )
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
              placeholder="Ketuk untuk pilih dompet..."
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
                const opt = buildWalletOptions().find(o => o.value === val);
                form.setWalletHint(opt?.sublabel || "");
              }}
            />
          </>
        ) : (
          <>
            <CategoryPicker
              id="tx-from-wallet"
              label="Dari Dompet (Sumber)"
              placeholder="Ketuk untuk pilih dompet asal..."
              value={form.fromWalletId}
              selectedValueLabel={form.fromWalletLabel}
              accentColor={form.fromWalletColor}
              options={buildWalletOptions(form.toWalletId)}
              error={form.errors.fromWalletId}
              onSelect={(val: string, label: string, color?: string) => {
                form.setFromWalletId(val);
                form.setFromWalletLabel(label);
                form.setFromWalletColor(color || "");
              }}
            />

            <CategoryPicker
              id="tx-to-wallet"
              label="Ke Dompet (Tujuan)"
              placeholder="Ketuk untuk pilih dompet tujuan..."
              value={form.toWalletId}
              selectedValueLabel={form.toWalletLabel}
              accentColor={form.toWalletColor}
              options={buildWalletOptions(form.fromWalletId)}
              error={form.errors.toWalletId}
              onSelect={(val: string, label: string, color?: string) => {
                form.setToWalletId(val);
                form.setToWalletLabel(label);
                form.setToWalletColor(color || "");
              }}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="tx-transfer-fee"
                className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted"
              >
                Biaya Transfer / Admin <span className="normal-case font-medium opacity-75">(opsional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-ink-muted">
                  Rp
                </span>
                <input
                  id="tx-transfer-fee"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={form.transferFee}
                  onChange={(e) => form.setTransferFee(formatRupiah(e.target.value))}
                  className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card pl-10 pr-3.5 py-2.5 font-mono text-sm font-medium text-ink-primary tabular-nums placeholder:text-ink-muted/60 shadow-brutal-sm outline-none transition-all duration-75 focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]"
                />
              </div>
            </div>
          </>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="tx-notes"
            className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted"
          >
            Catatan <span className="normal-case font-medium opacity-75">(opsional)</span>
          </label>
          <textarea
            id="tx-notes"
            rows={3}
            placeholder="Tulis catatan tambahan..."
            value={form.notes}
            onChange={(e) => form.setNotes(e.target.value)}
            className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card px-3.5 py-2.5 text-sm font-medium text-ink-primary placeholder:text-ink-muted/60 shadow-brutal-sm outline-none resize-none transition-all duration-75 focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]"
          />
        </div>

        {overdraftWarning && (
          <div className="flex items-start gap-2.5 rounded-[8px] border-[1.5px] border-ink-primary bg-sem-warning-surface p-3 shadow-brutal-sm text-sem-warning">
            <AlertTriangle size={16} strokeWidth={2.5} className="shrink-0 mt-0.5 text-sem-warning-icon" />
            <p className="text-xs font-bold leading-snug">
              Peringatan Saldo Minus: Saldo &ldquo;{overdraftWarning.walletName}&rdquo; akan menjadi{" "}
              <span className="font-mono font-bold text-sem-expense tabular-nums">
                {formatIDR(overdraftWarning.projected)}
              </span>
              . Pastikan nominal dan dompet sudah benar.
            </p>
          </div>
        )}

        <BrutalButton
          variant={form.activeType === "expense" ? "danger" : "primary"}
          size="lg"
          fullWidth
          onClick={form.handleSubmit}
          disabled={form.isLoading}
        >
          {form.isLoading ? "Menyimpan..." : `Simpan ${activeTab.label}`}
        </BrutalButton>
      </div>

      {form.scannerOpen && (
        <ScannerOverlay
          onClose={() => form.setScannerOpen(false)}
          onResult={form.handleScanResult}
          localCategories={form.categories.map(c => c.name).join(",")}
        />
      )}
    </FormPageTemplate>
  );
}
