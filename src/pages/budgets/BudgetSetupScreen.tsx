import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Plus, Target, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Budget } from "@/db/db";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { getColorToken } from "@/lib/colorMap";
import { formatIDR } from "@/lib/utils";
import { BrutalButton, ConfirmModal, EmptyState, SmallIconButton } from "@/components/atoms";
import { FormPageTemplate } from "@/components/templates";

const CYCLE_LABELS: Record<Budget["cycle"], string> = {
  weekly: "Mingguan",
  monthly: "Bulanan",
  yearly: "Tahunan",
};

const SHORT_CYCLE_LABELS: Record<Budget["cycle"], string> = {
  weekly: "mgg",
  monthly: "bln",
  yearly: "thn",
};

export function BudgetSetupScreen() {
  const navigate = useNavigate();
  const { budgets, removeBudget } = useBudgets();
  const { expenseCategories } = useCategories();

  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);

  async function handleDeleteConfirm() {
    if (deletingBudget?.id) {
      await removeBudget(deletingBudget.id);
      toast.success("Anggaran berhasil dihapus.");
    }
    setDeletingBudget(null);
  }

  const sortedBudgets = [...budgets].sort((a, b) => b.amount - a.amount);
  const totalTarget = budgets.reduce((sum, budget) => sum + budget.amount, 0);

  return (
    <>
      <FormPageTemplate
        title="Atur anggaran"
        onBack={() => navigate(-1)}
        headerAction={
          <BrutalButton
            variant="primary"
            size="sm"
            onClick={() => navigate("/settings/budgets/add")}
          >
            <Plus size={14} strokeWidth={2.5} />
            Tambah
          </BrutalButton>
        }
      >
        <div className="flex flex-col gap-4 p-4 pb-8">
          {/* ── Summary Strip ──────────────────────────────────────────────── */}
          <div className="flex items-center justify-between gap-3 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                Total target anggaran
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink-primary tabular-nums">
                {budgets.length} anggaran aktif
              </p>
            </div>
            <p className="font-mono text-[18px] font-bold text-ink-primary tabular-nums shrink-0">
              {formatIDR(totalTarget)}
            </p>
          </div>

          {sortedBudgets.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Belum ada anggaran"
              description="Buat anggaran untuk membatasi pengeluaran per kategori."
              onClick={() => navigate("/settings/budgets/add")}
            />
          ) : (
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-ink-primary">
                  Daftar anggaran
                </h2>
                <span className="text-[11px] font-medium text-ink-muted">
                  Urut batas terbesar
                </span>
              </div>

              <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
                {sortedBudgets.map((budget) => {
                  const catIds = budget.categoryIds || [];
                  const firstCat =
                    catIds.length > 0
                      ? expenseCategories.find((c) => c.id === catIds[0])
                      : undefined;
                  const tok = getColorToken(firstCat?.colorClass);
                  const budgetLabel = budget.name || firstCat?.name || "Anggaran";

                  return (
                    <div
                      key={budget.id}
                      className="flex items-stretch bg-surface-card"
                    >
                      <div
                        className="w-1 shrink-0 rounded-none"
                        style={{ backgroundColor: tok.accentHex }}
                      />

                      <div className="flex flex-1 min-w-0 items-center justify-between gap-3 px-3.5 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-ink-primary truncate">
                            {budgetLabel}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-ink-muted truncate">
                            {catIds.length} kategori, {CYCLE_LABELS[budget.cycle]}
                          </p>
                          <p className="mt-0.5 font-mono text-xs font-bold text-ink-primary tabular-nums">
                            {formatIDR(budget.amount)}{" "}
                            <span className="font-sans font-medium text-ink-muted">
                              / {SHORT_CYCLE_LABELS[budget.cycle]}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <SmallIconButton
                            onClick={() => navigate(`/settings/budgets/edit/${budget.id}`)}
                            icon={Pencil}
                            variant="white"
                            size="sm"
                            aria-label={`Edit ${budgetLabel}`}
                          />
                          <SmallIconButton
                            onClick={() => setDeletingBudget(budget)}
                            icon={Trash2}
                            variant="rose"
                            size="sm"
                            aria-label={`Hapus ${budgetLabel}`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-[8px] border border-ink-primary bg-surface-card p-3.5">
            <p className="text-xs font-bold text-ink-primary">
              Siklus anggaran bulanan
            </p>
            <p className="mt-1 text-xs font-medium leading-relaxed text-ink-muted">
              Mengikuti tanggal mulai siklus yang diatur pada menu Profil dan pengaturan.
            </p>
          </div>
        </div>
      </FormPageTemplate>

      <ConfirmModal
        open={!!deletingBudget}
        title="Hapus anggaran"
        message="Yakin ingin menghapus anggaran ini?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingBudget(null)}
      />
    </>
  );
}
