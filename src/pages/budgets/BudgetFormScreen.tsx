import { useState, useEffect } from "react";
import { AppHeader } from "@/components/atoms/AppHeader";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { BrutalInput } from "@/components/atoms/BrutalInput";
import { SelectField } from "@/components/atoms/SelectField";
import {
  SelectPickerScreen,
  type SelectOption,
} from "@/components/molecules";
import { Check, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { cn, formatRupiah, parseCurrency } from "@/lib/utils";
import { getColorToken } from "@/lib/colorMap";
import { useNavigate, useParams } from "react-router-dom";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";


export function BudgetFormScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const { addBudget, updateBudget, budgets } = useBudgets();
  const { expenseCategories } = useCategories();

  const [name, setName] = useState("");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [cycle, setCycle] = useState<"weekly" | "monthly" | "yearly">("monthly");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [activePicker, setActivePicker] = useState<"category" | null>(null);

  // Load initial data if editing
  useEffect(() => {
    if (isEditMode && budgets.length > 0) {
      const budget = budgets.find(b => b.id === id);
      if (budget) {
        setName(budget.name);
        setCategoryIds(budget.categoryIds);
        setAmount(formatRupiah(budget.amount.toString()));
        setCycle(budget.cycle);
      }
    }
  }, [isEditMode, budgets, id]);

  async function handleSave() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nama anggaran wajib diisi.";
    if (categoryIds.length === 0) errs.categoryIds = "Minimal pilih 1 kategori.";
    const parsedAmount = parseCurrency(amount);
    if (!amount || parsedAmount <= 0) errs.amount = "Nominal harus diisi dengan benar.";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSaving(true);
    try {
      const data = {
        name: name.trim(),
        categoryIds,
        amount: parsedAmount,
        cycle,
      };

      if (isEditMode && id) {
        await updateBudget(id, data);
      } else {
        await addBudget(data);
      }
      navigate(-1); // Go back after success
    } catch (e: any) {
      setErrors({ form: e.message || "Gagal menyimpan anggaran." });
    } finally {
      setIsSaving(false);
    }
  }

  // Options for categories
  const categoryOptions: SelectOption[] = expenseCategories.map((c) => {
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
            "flex h-7 w-7 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary",
            tok.surfaceClass
          )}
        >
          <IconComp size={14} strokeWidth={2.5} className={tok.inkClass} />
        </div>
      ),
    };
  });

  return (
    <div className="flex flex-col h-full bg-surface-canvas">
      <AppHeader
        title={isEditMode ? "Edit Anggaran" : "Tambah Anggaran"}
        onBack={() => navigate(-1)}
      />

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 pb-24">


        {/* Name Input */}
        <div className="flex flex-col gap-1.5">
          <BrutalInput
            label="Nama Anggaran"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            error={errors.name}
            placeholder="Contoh: Kebutuhan Pokok"
          />
        </div>

        {/* Category Picker */}
        <SelectField
          id="bdgt-category"
          label="Kategori Pengeluaran"
          value={categoryIds.length > 0 ? `${categoryIds.length} Kategori Dipilih` : ""}
          placeholder="Pilih Kategori"
          error={errors.categoryIds}
          onClick={() => {
            setActivePicker("category");
          }}
        />

        {/* Amount Input */}
        <div className="flex flex-col gap-1.5">
          <BrutalInput
            label="Nominal Target"
            type="text"
            inputMode="numeric"
            value={amount ? `Rp ${amount}` : ""}
            onChange={(e) => {
              setAmount(formatRupiah(e.target.value));
              if (errors.amount) setErrors((p) => ({ ...p, amount: "" }));
              setErrors((p) => ({ ...p, amount: "" }));
            }}
            error={errors.amount}
            placeholder="Rp 0"
          />
        </div>

        {/* Cycle Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
            Siklus Waktu
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "weekly", label: "Mingguan" },
                { value: "monthly", label: "Bulanan" },
                { value: "yearly", label: "Tahunan" },
              ] as const
            ).map((opt) => {
              const active = cycle === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCycle(opt.value)}
                  className={cn(
                    "h-11 rounded-[8px] border-[1.5px] border-ink-primary flex items-center justify-center text-xs font-bold tactile-sm cursor-pointer",
                    active ? "bg-brand-lime text-ink-primary" : "bg-surface-card text-ink-muted"
                  )}
                >
                  {active && <Check size={14} strokeWidth={3} className="mr-1" />}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save Button */}
        <BrutalButton
          variant="primary"
          className="w-full mt-4"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "Menyimpan..." : "Simpan Anggaran"}
        </BrutalButton>
      </div>

      {/* Select Picker Overlay */}
      {activePicker === "category" && (
        <div className="absolute inset-0 z-[100] animate-in slide-in-from-right duration-250 ease-out bg-surface-canvas">
          <SelectPickerScreen
            title="Pilih Kategori"
            options={categoryOptions}
            selectedValues={categoryIds}
            multiple={true}
            onSelectMultiple={(vals: string[]) => {
              setCategoryIds(vals);
              setActivePicker(null);
              setErrors((prev) => ({ ...prev, categoryIds: "" }));
            }}
            onClose={() => setActivePicker(null)}
            searchable
          />
        </div>
      )}
    </div>
  );
}
