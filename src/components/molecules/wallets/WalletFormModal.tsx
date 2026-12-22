import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { BrutalInput } from "@/components/atoms/BrutalInput";
import { cn, formatIDR, formatSignedRupiah, parseSignedCurrency } from "@/lib/utils";
import { COLOR_OPTIONS, getColorToken } from "@/lib/colorMap";
import type { Wallet } from "@/db/db";
import type { WalletCreateInput, WalletUpdateInput } from "@/lib/validation";

// ─── Helper ───────────────────────────────────────────────────────────────────

const LIGHT_SWATCH_KEYS = new Set(["brutal-lime", "brutal-pink", "brutal-orange"]);

function formatPreviewBalance(amount: number, currency: "IDR" | "USD"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  }
  return formatIDR(amount);
}

// ─── WalletFormModal ──────────────────────────────────────────────────────────
// Reusable bottom sheet modal for Add AND Edit wallet

interface WalletFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (wallet: WalletCreateInput & WalletUpdateInput) => Promise<void>;
  /** Pre-fill for edit mode */
  initialData?: Wallet;
  mode?: "add" | "edit";
  isFirstWallet?: boolean;
}

export function WalletFormModal({
  open,
  onClose,
  onSave,
  initialData,
  mode = "add",
  isFirstWallet = false,
}: WalletFormModalProps) {
  if (!open) return null;

  return (
    <WalletFormContent
      key={`${mode}-${initialData?.id ?? "new"}-${initialData?.updatedAt ?? ""}-${isFirstWallet ? "first" : "next"}`}
      onClose={onClose}
      onSave={onSave}
      initialData={initialData}
      mode={mode}
      isFirstWallet={isFirstWallet}
    />
  );
}

// ─── Inner Form (mounts fresh on open, zero set-state-in-effect) ──────────────

interface WalletFormContentProps {
  onClose: () => void;
  onSave: (wallet: WalletCreateInput & WalletUpdateInput) => Promise<void>;
  initialData?: Wallet;
  mode: "add" | "edit";
  isFirstWallet: boolean;
}

function WalletFormContent({
  onClose,
  onSave,
  initialData,
  mode,
  isFirstWallet,
}: WalletFormContentProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const currency: "IDR" | "USD" = initialData?.currency ?? "IDR";
  const [colorClass, setColorClass] = useState(
    initialData?.colorClass ?? "brutal-lime"
  );
  const [balance, setBalance] = useState(
    initialData?.balance != null ? formatSignedRupiah(Number(initialData.balance)) : ""
  );
  const [isPrimary, setIsPrimary] = useState<boolean>(
    mode === "edit" ? Boolean(initialData?.isPrimary) : isFirstWallet
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isPrimaryLocked =
    (mode === "edit" && Boolean(initialData?.isPrimary)) ||
    (mode === "add" && isFirstWallet);

  const selectedToken = getColorToken(colorClass);
  const parsedBalance = parseSignedCurrency(balance);
  const hasBalanceDiff =
    mode === "edit" &&
    initialData != null &&
    parsedBalance !== (initialData.balance ?? 0);
  const balanceDiff =
    mode === "edit" && initialData != null
      ? parsedBalance - (initialData.balance ?? 0)
      : 0;

  async function handleSave() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nama dompet wajib diisi.";
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsLoading(true);
    try {
      if (mode === "edit") {
        await onSave({
          name: name.trim(),
          currency,
          colorClass,
          isPrimary,
          ...(hasBalanceDiff ? { targetBalance: parsedBalance } : {}),
        });
      } else {
        await onSave({
          name: name.trim(),
          currency,
          colorClass,
          initialBalance: parsedBalance,
          isPrimary,
        });
      }
      toast.success(
        mode === "edit" ? "Dompet berhasil diperbarui." : "Dompet berhasil ditambahkan."
      );
      onClose();
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Gagal menyimpan dompet.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-ink-primary/60" onClick={onClose} />
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[60] mx-auto w-full max-w-[430px]",
          "rounded-t-[16px] border-t-2 border-x-2 border-ink-primary bg-surface-card",
          "pb-[calc(var(--safe-bottom)+16px)] flex flex-col max-h-[85dvh]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Grab handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-border-divider shrink-0" />

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-divider px-4 py-3">
          <h2 className="font-display text-[18px] font-bold text-ink-primary">
            {mode === "edit" ? "Edit dompet" : "Tambah dompet"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat cursor-pointer"
          >
            <X size={14} strokeWidth={2.25} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-2 flex flex-col gap-4">
          {/* Live Synchronized Wallet Preview Card */}
          <div
            className={cn(
              "flex items-stretch overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary shadow-brutal-md transition-colors",
              isPrimary ? "bg-surface-sand" : "bg-surface-card"
            )}
          >
            <div
              className="w-1.5 shrink-0 rounded-none"
              style={{ backgroundColor: selectedToken.accentHex }}
            />
            <div className="flex flex-1 items-center justify-between gap-3 px-3.5 py-3 min-w-0">
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-ink-primary truncate">
                  {name.trim() || "Nama dompet"}
                </p>
                <p className="font-mono text-[18px] font-bold text-ink-primary tabular-nums truncate mt-0.5 leading-tight">
                  {formatPreviewBalance(parsedBalance, currency)}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-[4px] border border-ink-primary px-2 py-0.5 text-[11px] font-semibold",
                  isPrimary
                    ? "bg-surface-card text-ink-primary"
                    : "bg-surface-canvas text-ink-muted"
                )}
              >
                {isPrimary ? "Utama" : "Pratinjau"}
              </span>
            </div>
          </div>

          <BrutalInput
            id="wallet-name"
            label="Nama dompet"
            placeholder="Contoh: Kas, BCA, GoPay..."
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: "" }));
            }}
            error={errors.name}
          />

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="wallet-balance"
                className="text-xs font-semibold text-ink-muted"
              >
                {mode === "edit" ? "Saldo riil (rekonsiliasi)" : "Saldo awal"}
              </label>
              <button
                type="button"
                onClick={() => {
                  const next = balance.trim().startsWith("-")
                    ? balance.trim().slice(1)
                    : `-${balance.trim()}`;
                  setBalance(formatSignedRupiah(next));
                }}
                aria-label="Ubah tanda positif atau negatif saldo"
                className="rounded-[6px] border border-ink-primary bg-surface-card px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-primary tactile-flat cursor-pointer"
              >
                +/-
              </button>
            </div>

            <div className="flex items-center rounded-[8px] border border-ink-primary bg-surface-card px-3.5 py-2.5 transition-colors focus-within:border-[1.5px]">
              <span className="text-sm font-semibold text-ink-muted mr-2 select-none">
                {currency === "USD" ? "$" : "Rp"}
              </span>
              <input
                id="wallet-balance"
                placeholder="0"
                type="text"
                inputMode="text"
                value={balance}
                onChange={(e) => setBalance(formatSignedRupiah(e.target.value))}
                className="w-full bg-transparent text-right font-mono text-sm font-bold text-ink-primary placeholder:text-ink-muted/60 tabular-nums outline-none"
              />
            </div>

            {hasBalanceDiff && (
              <p
                className={cn(
                  "text-[11px] font-semibold font-mono tabular-nums",
                  balanceDiff > 0 ? "text-sem-income" : "text-sem-expense"
                )}
              >
                Penyesuaian saldo awal: {balanceDiff > 0 ? "+" : ""}
                {formatIDR(balanceDiff)}
              </p>
            )}
          </div>

          {/* Color */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">
                Warna aksen kartu
              </span>
              <span className="text-xs font-semibold text-ink-primary">
                {selectedToken.label}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {COLOR_OPTIONS.map((opt) => {
                const isSelected = colorClass === opt.key;
                const isLight = LIGHT_SWATCH_KEYS.has(opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setColorClass(opt.key)}
                    aria-label={`Pilih warna ${opt.label}`}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex h-10 items-center justify-center rounded-[6px] border border-ink-primary cursor-pointer transition-transform active:scale-95",
                      opt.swatchClass,
                      isSelected &&
                        "border-[1.5px] ring-1 ring-ink-primary ring-offset-1 ring-offset-surface-card"
                    )}
                  >
                    {isSelected && (
                      <Check
                        size={16}
                        strokeWidth={3}
                        className={isLight ? "text-ink-primary" : "text-surface-card"}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Wallet Switch */}
          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-ink-primary bg-surface-canvas px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-primary">
                Jadikan dompet utama
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-ink-muted leading-snug">
                {mode === "edit" && Boolean(initialData?.isPrimary)
                  ? "Dompet ini sudah menjadi utama. Pilih dompet lain untuk mengganti."
                  : isFirstWallet && mode === "add"
                    ? "Dompet pertama otomatis menjadi dompet utama."
                    : "Tampil paling menonjol di Beranda dan jadi pilihan utama."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPrimary}
              aria-label="Jadikan dompet utama"
              disabled={isPrimaryLocked}
              onClick={() => setIsPrimary((prev) => !prev)}
              className={cn(
                "relative h-6 w-11 shrink-0 rounded-full border-[1.5px] border-ink-primary transition-colors",
                isPrimary ? "bg-brand-lime" : "bg-surface-card",
                isPrimaryLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
              )}
            >
              <span
                className={cn(
                  "block h-4 w-4 rounded-full border border-ink-primary bg-surface-card transition-transform",
                  isPrimary ? "translate-x-[21px]" : "translate-x-[3px]"
                )}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-divider bg-surface-card px-4 pt-3">
          <BrutalButton
            id="wallet-save-btn"
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSave}
            disabled={isLoading}
          >
            {isLoading
              ? "Menyimpan..."
              : mode === "edit"
              ? "Simpan perubahan"
              : "Simpan dompet"}
          </BrutalButton>
        </div>
      </div>
    </>
  );
}
