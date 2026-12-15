import { useState } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, Trash2, X } from "lucide-react";

// ─── ConfirmModal ─────────────────────────────────────────────────────────────
// Centered dialog untuk konfirmasi aksi destruktif.
// Gunakan sebagai pengganti `window.confirm()` untuk UX yang lebih baik.

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  /** Called when user clicks confirm. Can be async. */
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Ya, Hapus",
  cancelLabel = "Batal",
  variant = "danger",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  }

  const headerStyle =
    variant === "danger"
      ? "bg-sem-expense-surface text-sem-expense"
      : "bg-sem-warning-surface text-sem-warning";
  const confirmBg =
    variant === "danger"
      ? "bg-sem-expense text-white"
      : "bg-brand-lime text-ink-primary";

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60] bg-ink-primary/60"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div
        className={cn(
          "fixed left-1/2 top-1/2 z-[70] w-[calc(100%-32px)] max-w-[380px]",
          "-translate-x-1/2 -translate-y-1/2 overflow-hidden",
          "rounded-[8px] border-2 border-ink-primary bg-surface-card shadow-brutal-lg",
          "animate-in fade-in zoom-in-95 duration-150"
        )}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        {/* Header */}
        <div
          className={cn(
            "flex items-center gap-3 border-b-[1.5px] border-ink-primary px-4 py-3.5",
            headerStyle
          )}
        >
          {variant === "danger" ? (
            <Trash2 size={20} strokeWidth={2.5} className="shrink-0" />
          ) : (
            <AlertTriangle size={20} strokeWidth={2.5} className="shrink-0" />
          )}
          <h2
            id="confirm-title"
            className="flex-1 font-display text-base font-bold"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-sm cursor-pointer"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-4">
          <p className="text-sm font-medium leading-relaxed text-ink-primary">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5 border-t border-divider bg-surface-canvas px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className={cn(
              "flex-1 rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-sm font-bold tactile-sm cursor-pointer",
              "bg-surface-card text-ink-primary",
              loading && "opacity-50"
            )}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={cn(
              "flex-1 rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-sm font-bold tactile-sm cursor-pointer",
              confirmBg,
              loading && "opacity-70"
            )}
          >
            {loading ? "..." : confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}
