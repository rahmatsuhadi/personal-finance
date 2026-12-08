import { useState, useEffect } from "react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { BrutalInput } from "@/components/atoms/BrutalInput";
import { cn, formatIDR, formatSignedRupiah, parseSignedCurrency } from "@/lib/utils";
import { X } from "lucide-react";
import type { Wallet } from "@/db/db";
import type { WalletCreateInput, WalletUpdateInput } from "@/lib/validation";
import { toast } from "sonner";

// ─── Color Options ─────────────────────────────────────────────────────────────

const COLOR_OPTIONS: { label: string; value: string; bg: string }[] = [
  { label: "Hijau Lime", value: "brutal-lime", bg: "bg-brutal-lime" },
  { label: "Cyan", value: "brutal-cyan", bg: "bg-brutal-cyan" },
  { label: "Kuning", value: "brutal-yellow", bg: "bg-brutal-yellow" },
  { label: "Pink", value: "brutal-pink", bg: "bg-brutal-pink" },
  { label: "Ungu", value: "brutal-purple", bg: "bg-brutal-purple" },
  { label: "Emerald", value: "brutal-emerald", bg: "bg-brutal-emerald" },
  { label: "Merah", value: "brutal-rose", bg: "bg-brutal-rose" },
  { label: "Orange", value: "brutal-orange", bg: "bg-brutal-orange" },
];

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
      <div className="fixed inset-0 z-40 bg-brutal-black/60 " onClick={handleClose} />
      <div
        className={cn(
          "fixed bottom-15 left-0 right-0 z-50",
          "border-t-4 border-brutal-black bg-brutal-bg",
          "pb-[calc(var(--safe-bottom)+16px)]",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-brutal-black px-4 py-3">
          <h2 className="text-base font-black uppercase tracking-wider">
            {mode === "edit" ? "Edit Dompet" : "Tambah Dompet"}
          </h2>
          <button
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center border-2 border-brutal-black bg-brutal-white shadow-brutal-sm brutal-press"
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
              <label htmlFor="wallet-balance" className="text-xs font-bold uppercase tracking-wider">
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
                className="border-2 border-brutal-black bg-brutal-white px-2 py-0.5 text-[10px] font-black uppercase brutal-press"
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
              <p className="text-[11px] font-bold text-brutal-black/70">
                Penyesuaian saldo awal: {balanceDiff > 0 ? "+" : ""}
                {formatIDR(balanceDiff)}
              </p>
            )}
          </div>

          {/* Color */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider">Warna Kartu</label>
            <div className="grid grid-cols-4 gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setColorClass(opt.value)}
                  className={cn(
                    "flex h-12 items-center justify-center border-2 border-brutal-black brutal-press",
                    opt.bg,
                    colorClass === opt.value && "shadow-brutal-md"
                  )}
                >
                  {colorClass === opt.value && (
                    <span className="text-brutal-black font-black text-lg">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <BrutalButton
            id="wallet-save-btn"
            variant="accent"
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
