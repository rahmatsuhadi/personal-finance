import { useState, useEffect } from "react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { BrutalInput } from "@/components/atoms/BrutalInput";
import { cn, formatIDR, formatSignedRupiah, parseSignedCurrency } from "@/lib/utils";
import { COLOR_OPTIONS } from "@/lib/colorMap";
import { X } from "lucide-react";
import type { Wallet } from "@/db/db";
import type { WalletCreateInput, WalletUpdateInput } from "@/lib/validation";
import { toast } from "sonner";

// ─── WalletFormModal ──────────────────────────────────────────────────────────
// Reusable modal for Add AND Edit wallet

interface WalletFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (wallet: WalletCreateInput & WalletUpdateInput) => Promise<void>;
  /** Pre-fill for edit mode */
  initialData?: Wallet;
  mode?: "add" | "edit";
}

export function WalletFormModal({
  open,
  onClose,
  onSave,
  initialData,
  mode = "add",
}: WalletFormModalProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [currency, setCurrency] = useState<"IDR" | "USD">(
    initialData?.currency ?? "IDR"
  );
  const [colorClass, setColorClass] = useState(
    initialData?.colorClass ?? "brutal-lime"
  );
  const [balance, setBalance] = useState(
    initialData?.balance != null ? formatSignedRupiah(Number(initialData.balance)) : ""
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function reset() {
    setName(initialData?.name ?? "");
    setCurrency(initialData?.currency ?? "IDR");
    setColorClass(initialData?.colorClass ?? "brutal-lime");
    setBalance(
      initialData?.balance != null ? formatSignedRupiah(Number(initialData.balance)) : ""
    );
    setErrors({});
  }

  // Sync state when modal opens
  useEffect(() => {
    if (open) {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData]);

  function handleClose() {
    reset();
    onClose();
  }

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
          ...(hasBalanceDiff ? { targetBalance: parsedBalance } : {}),
        });
      } else {
        await onSave({
          name: name.trim(),
          currency,
          colorClass,
          initialBalance: parsedBalance,
        });
      }
      toast.success(
        mode === "edit" ? "Dompet berhasil diperbarui!" : "Dompet berhasil ditambahkan!"
      );
      onClose();
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Gagal menyimpan dompet.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-ink-primary/60" onClick={handleClose} />
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[60] mx-auto w-full max-w-[430px]",
          "rounded-t-[16px] border-t-2 sm:border-x-2 border-ink-primary bg-surface-canvas",
          "pb-[calc(var(--safe-bottom)+16px)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-divider bg-surface-card px-4 py-3 rounded-t-[16px]">
          <h2 className="font-display text-base font-bold text-ink-primary">
            {mode === "edit" ? "Edit Dompet" : "Tambah Dompet"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-sm cursor-pointer"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        <div className="px-4 pt-4 flex flex-col gap-4 max-h-[75vh] overflow-y-auto pb-4">
          <BrutalInput
            id="wallet-name"
            label="Nama Dompet"
            placeholder="cth. Kas, BCA, OVO..."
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
                className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted"
              >
                {mode === "edit" ? "Saldo Riil (Rekonsiliasi)" : "Saldo Awal"}
              </label>
              <button
                type="button"
                onClick={() => {
                  const next = balance.trim().startsWith("-")
                    ? balance.trim().slice(1)
                    : `-${balance.trim()}`;
                  setBalance(formatSignedRupiah(next));
                }}
                className="rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card px-2.5 py-0.5 text-[11px] font-bold text-ink-primary tactile-sm cursor-pointer"
              >
                +/-
              </button>
            </div>
            <BrutalInput
              id="wallet-balance"
              placeholder="0"
              type="text"
              inputMode="text"
              value={balance}
              onChange={(e) => setBalance(formatSignedRupiah(e.target.value))}
            />
            {hasBalanceDiff && (
              <p className="text-[11px] font-semibold text-ink-muted font-mono tabular-nums">
                Penyesuaian saldo awal: {balanceDiff > 0 ? "+" : ""}
                {formatIDR(balanceDiff)}
              </p>
            )}
          </div>

          {/* Color */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
              Warna Kartu
            </label>
            <div className="grid grid-cols-5 gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setColorClass(opt.key)}
                  className={cn(
                    "flex h-10 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary tactile-sm cursor-pointer",
                    opt.swatchClass,
                    colorClass === opt.key && "ring-2 ring-ink-primary ring-offset-1"
                  )}
                >
                  {colorClass === opt.key && (
                    <span
                      className={cn(
                        "font-black text-sm",
                        opt.key === "brutal-lime" ? "text-ink-primary" : "text-white"
                      )}
                    >
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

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
              ? "Simpan Perubahan"
              : "Simpan Dompet"}
          </BrutalButton>
        </div>
      </div>
    </>
  );
}
