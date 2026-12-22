import { useState } from "react";
import { Check, X, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { toast } from "sonner";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { BrutalInput } from "@/components/atoms/BrutalInput";
import { cn } from "@/lib/utils";
import { COLOR_OPTIONS, getColorToken } from "@/lib/colorMap";
import type { Category } from "@/db/db";

// ─── Options ──────────────────────────────────────────────────────────────────

interface IconOption {
  key: string;
  label: string;
}

const PRIMARY_ICON_OPTIONS: IconOption[] = [
  { key: "Tag", label: "Label" },
  { key: "Coffee", label: "Kopi" },
  { key: "ShoppingBag", label: "Belanja" },
  { key: "Car", label: "Transportasi" },
  { key: "Zap", label: "Tagihan" },
  { key: "Home", label: "Rumah" },
  { key: "Book", label: "Buku" },
  { key: "Utensils", label: "Makan" },
  { key: "Music", label: "Musik" },
  { key: "PlusCircle", label: "Pemasukan" },
  { key: "Smartphone", label: "Pulsa" },
  { key: "Briefcase", label: "Kerja" },
];

const EXTRA_ICON_OPTIONS: IconOption[] = [
  { key: "ShoppingCart", label: "Keranjang" },
  { key: "Banknote", label: "Gaji" },
  { key: "TrendingUp", label: "Investasi" },
  { key: "TrendingDown", label: "Pengeluaran" },
  { key: "HeartPulse", label: "Kesehatan" },
  { key: "GraduationCap", label: "Pendidikan" },
  { key: "Film", label: "Hiburan" },
  { key: "Gift", label: "Hadiah" },
  { key: "Plane", label: "Perjalanan" },
  { key: "Monitor", label: "Elektronik" },
  { key: "Gamepad2", label: "Permainan" },
  { key: "MinusCircle", label: "Lainnya" },
  { key: "Activity", label: "Aktivitas" },
  { key: "Scissors", label: "Perawatan" },
  { key: "Ticket", label: "Tiket" },
  { key: "Wifi", label: "Internet" },
  { key: "Package", label: "Paket" },
  { key: "Smile", label: "Pribadi" },
];

const ALL_ICON_OPTIONS: IconOption[] = [
  ...PRIMARY_ICON_OPTIONS,
  ...EXTRA_ICON_OPTIONS,
];

const LIGHT_SWATCH_KEYS = new Set(["brutal-lime", "brutal-pink", "brutal-orange"]);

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
  if (!open) return null;

  return (
    <CategoryFormContent
      key={`${mode}-${initialData?.id ?? defaultType}-${initialData?.updatedAt ?? ""}`}
      onClose={onClose}
      onSave={onSave}
      defaultType={defaultType}
      initialData={initialData}
      mode={mode}
    />
  );
}

// ─── Inner Form (mounts fresh on open, zero set-state-in-effect) ──────────────

interface CategoryFormContentProps {
  onClose: () => void;
  onSave: (category: Omit<Category, "id" | "updatedAt">) => Promise<void>;
  defaultType: "income" | "expense";
  initialData?: Category;
  mode: "add" | "edit";
}

function CategoryFormContent({
  onClose,
  onSave,
  defaultType,
  initialData,
  mode,
}: CategoryFormContentProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [type, setType] = useState<"income" | "expense">(
    initialData?.type ?? defaultType
  );
  const [colorClass, setColorClass] = useState(
    initialData?.colorClass ?? "brutal-rose"
  );
  const [icon, setIcon] = useState(initialData?.icon ?? "Tag");
  const [showAllIcons, setShowAllIcons] = useState(
    () => !PRIMARY_ICON_OPTIONS.some((opt) => opt.key === (initialData?.icon ?? "Tag"))
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const iconRegistry = LucideIcons as unknown as Record<
    string,
    LucideIcon | undefined
  >;
  const PreviewIcon = iconRegistry[icon] ?? LucideIcons.Tag;
  const selectedToken = getColorToken(colorClass);
  const selectedIconMeta = ALL_ICON_OPTIONS.find((opt) => opt.key === icon);
  const visibleIcons = showAllIcons ? ALL_ICON_OPTIONS : PRIMARY_ICON_OPTIONS;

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
      toast.success(
        mode === "edit"
          ? "Kategori berhasil diperbarui."
          : "Kategori berhasil ditambahkan."
      );
      onClose();
    } catch (e) {
      console.error(e);
      toast.error("Gagal menyimpan kategori.");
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
          "pb-[calc(var(--safe-bottom)+16px)] max-h-[85dvh] flex flex-col",
          "animate-in slide-in-from-bottom duration-200"
        )}
      >
        {/* Grab handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-border-divider shrink-0" />

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-divider px-4 py-3">
          <h2 className="font-display text-[18px] font-bold text-ink-primary">
            {mode === "edit" ? "Edit kategori" : "Tambah kategori"}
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
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
          {/* Live Category Preview Row */}
          <div className="flex items-stretch overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card shadow-brutal-md">
            <div
              className="w-1.5 shrink-0 rounded-none"
              style={{ backgroundColor: selectedToken.accentHex }}
            />
            <div className="flex flex-1 items-center gap-3 px-3.5 py-3 min-w-0">
              <PreviewIcon
                size={18}
                strokeWidth={2.25}
                className="text-ink-primary shrink-0"
              />
              <p className="flex-1 min-w-0 text-sm font-bold text-ink-primary truncate">
                {name.trim() || "Nama kategori"}
              </p>
              <span className="shrink-0 rounded-[4px] border border-ink-primary bg-surface-canvas px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                {type === "expense" ? "Pengeluaran" : "Pemasukan"}
              </span>
            </div>
          </div>

          <BrutalInput
            id="cat-name"
            label="Nama kategori"
            placeholder="Contoh: Kopi & camilan, Gaji..."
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
              <span className="text-xs font-semibold text-ink-muted">Tipe</span>
              <div className="grid grid-cols-2 gap-1 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-1">
                <button
                  type="button"
                  onClick={() => setType("expense")}
                  className={cn(
                    "rounded-[6px] py-2 text-xs cursor-pointer transition-colors",
                    type === "expense"
                      ? "bg-surface-hero font-bold text-surface-card"
                      : "font-semibold text-ink-muted tactile-flat"
                  )}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => setType("income")}
                  className={cn(
                    "rounded-[6px] py-2 text-xs cursor-pointer transition-colors",
                    type === "income"
                      ? "bg-surface-hero font-bold text-surface-card"
                      : "font-semibold text-ink-muted tactile-flat"
                  )}
                >
                  Pemasukan
                </button>
              </div>
            </div>
          )}

          {/* Color Selector */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">
                Warna aksen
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

          {/* Icon Selector (6-col 2x6 primary grid) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">
                Ikon kategori
              </span>
              <span className="text-xs font-semibold text-ink-primary">
                {selectedIconMeta?.label ?? icon}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {visibleIcons.map((opt) => {
                const IconComp = iconRegistry[opt.key];
                if (!IconComp) return null;
                const isSelected = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIcon(opt.key)}
                    aria-label={`Pilih ikon ${opt.label}`}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex h-10 items-center justify-center rounded-[6px] cursor-pointer transition-colors",
                      isSelected
                        ? "border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary"
                        : "border border-ink-primary bg-surface-card text-ink-primary tactile-flat"
                    )}
                  >
                    <IconComp size={18} strokeWidth={isSelected ? 2.5 : 2} />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowAllIcons((prev) => !prev)}
              className="self-start text-[11px] font-semibold text-ink-muted hover:text-ink-primary underline underline-offset-2 cursor-pointer"
            >
              {showAllIcons ? "Ringkas daftar ikon" : "Tampilkan ikon lainnya"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-divider bg-surface-card px-4 pt-3">
          <BrutalButton
            id="cat-save-btn"
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSave}
            disabled={isLoading}
          >
            {isLoading ? "Menyimpan..." : "Simpan kategori"}
          </BrutalButton>
        </div>
      </div>
    </>
  );
}
