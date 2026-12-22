import { useState } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, Trash2, X } from "lucide-react";

// ─── ConfirmModal ─────────────────────────────────────────────────────────────
// Centered Swiss dialog with 4px top semantic accent strip.

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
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

  const accentBar = variant === "danger" ? "bg-sem-expense" : "bg-brand-lime";
  const iconTone = variant === "danger" ? "text-sem-expense" : "text-ink-primary";
  const confirmBg =
    variant === "danger"
      ? "bg-sem-expense text-surface-card"
      : "bg-brand-lime text-ink-primary";

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-ink-primary/60"
        onClick={onCancel}
      />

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
        <div className={cn("h-1 w-full", accentBar)} />

        <div className="flex items-center gap-2.5 border-b border-divider bg-surface-card px-4 py-3.5">
          {variant === "danger" ? (
            <Trash2 size={18} strokeWidth={2.25} className={cn("shrink-0", iconTone)} />
          ) : (
            <AlertTriangle size={18} strokeWidth={2.25} className={cn("shrink-0", iconTone)} />
          )}
          <h2 id="confirm-title" className="flex-1 font-display text-[16px] font-bold text-ink-primary">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat cursor-pointer"
          >
            <X size={14} strokeWidth={2.25} />
          </button>
        </div>

        <div className="px-4 py-4">
          <p className="text-[13px] font-medium leading-relaxed text-ink-muted">
            {message}
          </p>
        </div>

        <div className="flex gap-2.5 border-t border-divider bg-surface-card px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className={cn(
              "flex-1 rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-sm font-bold tactile-flat cursor-pointer",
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
              "flex-1 rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-sm font-bold tactile-md cursor-pointer",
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
