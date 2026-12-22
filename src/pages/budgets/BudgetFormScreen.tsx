import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as LucideIcons from "lucide-react";
import { Check, X, type LucideIcon } from "lucide-react";
import type { Budget } from "@/db/db";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { getColorToken } from "@/lib/colorMap";
import { cn, formatIDR, formatRupiah, parseCurrency } from "@/lib/utils";
import { BrutalButton, BrutalInput, SelectField } from "@/components/atoms";
import { SelectPickerScreen, type SelectOption } from "@/components/molecules";
import { FormPageTemplate } from "@/components/templates";

const CYCLE_OPTIONS = [
  { value: "weekly", label: "Mingguan", days: 7 },
  { value: "monthly", label: "Bulanan", days: 30 },
  { value: "yearly", label: "Tahunan", days: 365 },
] as const;

const CYCLE_LABELS: Record<Budget["cycle"], string> = {
  weekly: "Mingguan",
  monthly: "Bulanan",
  yearly: "Tahunan",
};

interface BudgetFormFieldsProps {
  initialBudget: Budget | null;
  isEditMode: boolean;
  budgetId?: string;
}

function BudgetFormFields({
  initialBudget,
  isEditMode,
  budgetId,
}: BudgetFormFieldsProps) {
  const navigate = useNavigate();
  const { addBudget, updateBudget } = useBudgets();
  const { expenseCategories } = useCategories();
  const amountInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialBudget?.name ?? "");
  const [categoryIds, setCategoryIds] = useState<string[]>(
    initialBudget?.categoryIds ?? []
  );
  const [amount, setAmount] = useState(
    initialBudget ? formatRupiah(initialBudget.amount.toString()) : ""
  );
  const [cycle, setCycle] = useState<Budget["cycle"]>(
    initialBudget?.cycle ?? "monthly"
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [activePicker, setActivePicker] = useState<"category" | null>(null);

  const parsedAmount = parseCurrency(amount);
  const cycleDays = CYCLE_OPTIONS.find((opt) => opt.value === cycle)?.days ?? 30;
  const dailyAverage = parsedAmount > 0 ? Math.round(parsedAmount / cycleDays) : 0;

  async function handleSave() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nama anggaran wajib diisi.";
    if (categoryIds.length === 0) errs.categoryIds = "Minimal pilih 1 kategori.";
    if (!amount || parsedAmount <= 0) errs.amount = "Target batas pengeluaran wajib diisi.";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        categoryIds,
        amount: parsedAmount,
        cycle,
      };

      if (isEditMode && budgetId) {
        await updateBudget(budgetId, payload);
      } else {
        await addBudget(payload);
      }
      navigate(-1);
    } catch (err: unknown) {
      setErrors({
        form: err instanceof Error ? err.message : "Gagal menyimpan anggaran.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  function removeCategory(targetId: string) {
    setCategoryIds((prev) => prev.filter((item) => item !== targetId));
  }

  const iconRegistry = LucideIcons as unknown as Record<string, LucideIcon | undefined>;
  const categoryOptions: SelectOption[] = expenseCategories.map((c) => {
    const IconComp = iconRegistry[c.icon || "Tag"] ?? LucideIcons.Tag;
    const tok = getColorToken(c.colorClass);
    return {
      value: c.id,
      label: c.name,
      prefix: (
        <div
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-[6px] border border-ink-primary",
            tok.surfaceClass
          )}
        >
          <IconComp size={14} strokeWidth={2.25} className={tok.inkClass} />
        </div>
      ),
    };
  });

  const selectedCategories = categoryIds
    .map((cid) => expenseCategories.find((c) => c.id === cid))
    .filter((c): c is NonNullable<typeof c> => c !== undefined);

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <FormPageTemplate
        title={isEditMode ? "Edit anggaran" : "Tambah anggaran"}
        onBack={() => navigate(-1)}
        footer={
          <BrutalButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving
              ? "Menyimpan..."
              : isEditMode
                ? "Simpan perubahan"
                : "Simpan anggaran"}
          </BrutalButton>
        }
      >
        <div className="flex flex-col gap-5 p-4 pb-8">
          {/* ── Deep Forest Target Hero Card (editable Rupiah input) ──────── */}
          <div className="flex flex-col gap-1.5">
            <div
              onClick={() => amountInputRef.current?.focus()}
              className="rounded-[8px] border-2 border-ink-primary bg-surface-hero p-4 shadow-brutal-lg cursor-text"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="bdgt-amount"
                  className="text-xs font-medium text-ink-on-dark-muted cursor-pointer"
                >
                  Target batas pengeluaran
                </label>
                <span className="rounded-[4px] border border-brand-lime bg-surface-hero-pine px-2 py-0.5 text-[11px] font-semibold text-brand-lime">
                  {CYCLE_LABELS[cycle]}
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2 border-b border-surface-hero-pine pb-1 focus-within:border-brand-lime">
                <span className="font-mono text-[28px] font-bold text-ink-on-dark-muted select-none shrink-0 leading-tight">
                  Rp
                </span>
                <input
                  ref={amountInputRef}
                  id="bdgt-amount"
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => {
                    setAmount(formatRupiah(e.target.value));
                    if (errors.amount) setErrors((p) => ({ ...p, amount: "" }));
                  }}
                  placeholder="0"
                  aria-label="Target batas pengeluaran dalam Rupiah"
                  className="w-full min-w-0 bg-transparent font-mono text-[28px] font-bold text-surface-card placeholder:text-ink-on-dark-muted/50 tabular-nums leading-tight focus:outline-none focus-visible:outline-none"
                />
              </div>

              <p className="mt-2 font-mono text-[11px] font-medium text-ink-on-dark-muted tabular-nums">
                {dailyAverage > 0
                  ? `Rata-rata ${formatIDR(dailyAverage)} per hari`
                  : "Ketuk nominal untuk mengatur target batas"}
              </p>
            </div>

            {errors.amount && (
              <p className="rounded-[6px] border border-sem-expense bg-surface-card px-3 py-1.5 text-xs font-semibold text-sem-expense">
                {errors.amount}
              </p>
            )}
          </div>

          {errors.form && (
            <p className="rounded-[6px] border border-sem-expense bg-surface-card px-3 py-2 text-xs font-semibold text-sem-expense">
              {errors.form}
            </p>
          )}

          {/* ── Name Input ─────────────────────────────────────────────────── */}
          <BrutalInput
            id="bdgt-name"
            label="Nama anggaran"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: "" }));
            }}
            error={errors.name}
            placeholder="Contoh: Makanan & Minuman"
          />

          {/* ── Multi-Select Category Picker + Removable Sand Chips ────────── */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="bdgt-category"
                className="text-xs font-semibold text-ink-muted"
              >
                Kategori pengeluaran
              </label>
              <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                {categoryIds.length} dipilih
              </span>
            </div>

            <SelectField
              id="bdgt-category"
              label=""
              value=""
              placeholder="Pilih kategori pengeluaran"
              error={errors.categoryIds}
              onClick={() => setActivePicker("category")}
            />

            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {selectedCategories.map((cat) => {
                  const tok = getColorToken(cat.colorClass);
                  return (
                    <span
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-ink-primary bg-surface-sand px-2 py-1 text-xs font-semibold text-ink-primary"
                    >
                      <span
                        className="h-3 w-1 shrink-0 rounded-none"
                        style={{ backgroundColor: tok.accentHex }}
                      />
                      <span className="truncate max-w-[160px]">{cat.name}</span>
                      <button
                        type="button"
                        onClick={() => removeCategory(cat.id)}
                        aria-label={`Hapus kategori ${cat.name}`}
                        className="flex h-4 w-4 items-center justify-center rounded-[2px] text-ink-primary hover:bg-ink-primary/10 cursor-pointer"
                      >
                        <X size={12} strokeWidth={2.5} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── 3-Col Cycle Switch ─────────────────────────────────────────── */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-muted">
              Siklus waktu
            </span>
            <div
              role="radiogroup"
              aria-label="Siklus waktu anggaran"
              className="grid grid-cols-3 gap-1 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-1"
            >
              {CYCLE_OPTIONS.map((opt) => {
                const active = cycle === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCycle(opt.value)}
                    className={cn(
                      "flex h-9 items-center justify-center gap-1 rounded-[6px] text-xs font-bold transition-colors cursor-pointer",
                      active
                        ? "bg-surface-hero text-surface-card"
                        : "bg-transparent text-ink-muted hover:text-ink-primary"
                    )}
                  >
                    {active && <Check size={13} strokeWidth={2.5} />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FormPageTemplate>

      {activePicker === "category" && (
        <div className="absolute inset-0 z-[100] animate-in slide-in-from-right duration-250 ease-out bg-surface-canvas">
          <SelectPickerScreen
            title="Pilih kategori"
            options={categoryOptions}
            selectedValues={categoryIds}
            multiple={true}
            onSelectMultiple={(vals: string[]) => {
              setCategoryIds(vals);
              setActivePicker(null);
              if (errors.categoryIds) {
                setErrors((prev) => ({ ...prev, categoryIds: "" }));
              }
            }}
            onClose={() => setActivePicker(null)}
            searchable
          />
        </div>
      )}
    </div>
  );
}

export function BudgetFormScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { budgets } = useBudgets();

  const existingBudget = isEditMode
    ? budgets.find((b) => b.id === id) ?? null
    : null;

  if (isEditMode && !existingBudget) {
    return (
      <FormPageTemplate title="Edit anggaran" onBack={() => navigate(-1)}>
        <div className="flex flex-1 items-center justify-center p-6">
          <p className="text-sm font-semibold text-ink-muted">
            Memuat data anggaran...
          </p>
        </div>
      </FormPageTemplate>
    );
  }

  return (
    <BudgetFormFields
      key={existingBudget?.id ?? "new"}
      initialBudget={existingBudget}
      isEditMode={isEditMode}
      budgetId={id}
    />
  );
}
