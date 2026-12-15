import { useState } from "react";
import { AppHeader, ConfirmModal, SmallIconButton, EmptyState } from "@/components/atoms";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { formatIDR } from "@/lib/utils";
import { Plus, Pencil, Trash2, Target, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import type { Budget } from "@/db/db";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { getColorToken } from "@/lib/colorMap";
import { toast } from "sonner";

export function BudgetSetupScreen() {
  const navigate = useNavigate();
  const { budgets, removeBudget } = useBudgets();
  const { expenseCategories } = useCategories();

  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);

  async function handleDeleteConfirm() {
    if (deletingBudget?.id) {
      await removeBudget(deletingBudget.id);
      toast.success("Anggaran berhasil dihapus!");
    }
    setDeletingBudget(null);
  }

  const cycleLabels: Record<string, string> = {
    weekly: "Mingguan",
    monthly: "Bulanan",
    yearly: "Tahunan",
  };

  return (
    <div className="flex flex-col h-full bg-surface-canvas">
      <AppHeader
        title="Atur Anggaran"
        onBack={() => navigate(-1)}
        action={
          <SmallIconButton
            onClick={() => navigate("/settings/budgets/add")}
            icon={Plus}
            variant="lime"
            size="sm"
            strokeWidth={3}
          />
        }
      />

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 pb-24">
        {budgets.length === 0 ? (
          <EmptyState
            icon={Target}
            title="Belum ada anggaran"
            description="Buat anggaran untuk membatasi pengeluaran per kategori."
            bgColor="bg-sem-warning-surface"
          />
        ) : (
          budgets.map((budget) => {
            const catIds = budget.categoryIds || [];
            const cat = catIds.length > 0 ? expenseCategories.find((c) => c.id === catIds[0]) : null;
            const tok = getColorToken(cat?.colorClass);
            const IconComp =
              (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[
                cat?.icon || "Target"
              ] ?? LucideIcons.Target;

            return (
              <div
                key={budget.id}
                className="flex items-center gap-3 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5 shadow-brutal-sm"
              >
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary",
                    tok.surfaceClass
                  )}
                >
                  <IconComp size={20} strokeWidth={2.5} className={tok.inkClass} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-ink-primary truncate">
                    {budget.name || cat?.name || "Anggaran"}
                  </p>
                  <p className="text-[11px] font-semibold text-ink-muted truncate mt-0.5">
                    {catIds.length} Kategori
                  </p>
                  <p className="font-mono text-xs font-bold text-sem-expense tabular-nums mt-1">
                    {formatIDR(budget.amount)}{" "}
                    <span className="font-sans font-medium text-ink-muted">
                      / {cycleLabels[budget.cycle]}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <SmallIconButton
                    onClick={() => navigate(`/settings/budgets/edit/${budget.id}`)}
                    icon={Pencil}
                    variant="lime"
                    size="sm"
                  />
                  <SmallIconButton
                    onClick={() => setDeletingBudget(budget)}
                    icon={Trash2}
                    variant="rose"
                    size="sm"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>



      <ConfirmModal
        open={!!deletingBudget}
        title="Hapus Anggaran"
        message="Yakin ingin menghapus anggaran ini?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingBudget(null)}
      />
    </div>
  );
}
