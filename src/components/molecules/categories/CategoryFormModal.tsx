import { useState, useEffect } from "react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { BrutalInput } from "@/components/atoms/BrutalInput";
import { cn } from "@/lib/utils";
import { COLOR_OPTIONS } from "@/lib/colorMap";
import { X, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import type { Category } from "@/db/db";
import { toast } from "sonner";

// ─── Options ──────────────────────────────────────────────────────────────────

const ICON_OPTIONS = [
  "Tag", "Coffee", "ShoppingCart", "Car", "Zap", "Film", "HeartPulse",
  "GraduationCap", "Briefcase", "TrendingUp", "TrendingDown", "Gift", "Smartphone",
  "Home", "Plane", "Book", "Music", "Utensils", "Monitor", "Gamepad2",
  "Banknote", "PlusCircle", "MinusCircle", "Activity", "Scissors",
  "ShoppingBag", "Ticket", "Wifi", "Package", "Smile"
];

// ─── CategoryFormModal ────────────────────────────────────────────────────────

interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (category: Omit<Category, "id" | "updatedAt">) => Promise<void>;
  defaultType?: "income" | "expense";
  initialData?: Category;
  mode?: "add" | "edit";
}

export function CategoryFormModal({
  open,
  onClose,
  onSave,
  defaultType = "expense",
  initialData,
  mode = "add",
}: CategoryFormModalProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [type, setType] = useState<"income" | "expense">(initialData?.type ?? defaultType);
  const [colorClass, setColorClass] = useState(initialData?.colorClass ?? "brutal-yellow");
  const [icon, setIcon] = useState(initialData?.icon ?? "Tag");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Reset Effect ───────────────────────────────────────────────────────────
  // Automatically reset form state when modal is opened to prevent stale data
  useEffect(() => {
    if (open) {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData, defaultType]);

  function reset() {
    setName(initialData?.name ?? "");
    setType(initialData?.type ?? defaultType);
    setColorClass(initialData?.colorClass ?? "brutal-yellow");
    setIcon(initialData?.icon ?? "Tag");
    setErrors({});
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSave() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nama kategori wajib diisi.";
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsLoading(true);
    try {
      await onSave({ name: name.trim(), type, colorClass, icon });
      toast.success(mode === "edit" ? "Kategori berhasil diperbarui!" : "Kategori berhasil ditambahkan!");
      reset(); // Reset after successful save
      onClose();
    } catch (e) {
      console.error(e);
      toast.error("Gagal menyimpan kategori.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!open) return null;

  const iconRegistry = LucideIcons as unknown as Record<string, LucideIcon | undefined>;

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-ink-primary/60" onClick={handleClose} />
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[60] mx-auto w-full max-w-[430px]",
          "rounded-t-[16px] border-t-2 sm:border-x-2 border-ink-primary bg-surface-canvas",
          "pb-[calc(var(--safe-bottom)+16px)] h-[85dvh] flex flex-col",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-divider bg-surface-card px-4 py-3 rounded-t-[16px]">
          <h2 className="font-display text-base font-bold text-ink-primary">
            {mode === "edit" ? "Edit Kategori" : "Tambah Kategori"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-sm cursor-pointer"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
          <BrutalInput
            id="cat-name"
            label="Nama Kategori"
            placeholder="cth. Makanan, Gaji, dll..."
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: "" }));
            }}
            error={errors.name}
          />

          {/* Type Selector (Only in Add mode) */}
          {mode === "add" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
                Tipe
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType("income")}
                  className={cn(
                    "rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-xs font-bold tactile-sm cursor-pointer",
                    type === "income"
                      ? "bg-sem-income-surface text-sem-income"
                      : "bg-surface-card text-ink-muted"
                  )}
                >
                  Pemasukan
                </button>
                <button
                  type="button"
                  onClick={() => setType("expense")}
                  className={cn(
                    "rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-xs font-bold tactile-sm cursor-pointer",
                    type === "expense"
                      ? "bg-sem-expense-surface text-sem-expense"
                      : "bg-surface-card text-ink-muted"
                  )}
                >
                  Pengeluaran
                </button>
              </div>
            </div>
          )}

          {/* Color Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
              Warna Latar Ikon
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

          {/* Icon Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
              Ikon
            </label>
            <div className="grid grid-cols-6 gap-2">
              {ICON_OPTIONS.map((iconName) => {
                const IconComp = iconRegistry[iconName];
                if (!IconComp) return null;
                const isSelected = icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={cn(
                      "flex h-10 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary tactile-sm cursor-pointer",
                      isSelected ? "bg-brand-lime text-ink-primary" : "bg-surface-card text-ink-primary"
                    )}
                  >
                    <IconComp size={18} strokeWidth={isSelected ? 3 : 2} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-divider bg-surface-card p-4">
          <BrutalButton
            id="cat-save-btn"
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSave}
            disabled={isLoading}
          >
            {isLoading ? "Menyimpan..." : "Simpan Kategori"}
          </BrutalButton>
        </div>
      </div>
    </>
  );
}
