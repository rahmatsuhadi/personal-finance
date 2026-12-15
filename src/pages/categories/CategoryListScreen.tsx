import { useState } from "react";
import { AppHeader, ConfirmModal, SmallIconButton, EmptyState } from "@/components/atoms";
import { useCategories } from "@/hooks/useCategories";
import { CategoryFormModal } from "@/components/molecules";
import { cn } from "@/lib/utils";
import { Plus, Pencil, Trash2, Tag, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import type { Category } from "@/db/db";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getColorToken } from "@/lib/colorMap";

export function CategoryListScreen() {
  const navigate = useNavigate();
  const { incomeCategories, expenseCategories, addCategory, updateCategory, removeCategory } = useCategories();
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const activeCategories = activeTab === "expense" ? expenseCategories : incomeCategories;

  async function handleDeleteConfirm() {
    if (deletingCategory?.id) {
      try {
        const res = await removeCategory(deletingCategory.id);
        if (res.reassignedCount > 0) {
          toast.success(
            `Kategori dihapus. ${res.reassignedCount} transaksi dipindahkan ke "Lainnya".`
          );
        } else {
          toast.success("Kategori berhasil dihapus!");
        }
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Gagal menghapus kategori.");
      }
    }
    setDeletingCategory(null);
  }

  return (
    <div className="flex flex-col h-full bg-surface-canvas">
      {/* Header */}
      <AppHeader
        title="Kelola Kategori"
        onBack={() => navigate(-1)}
        action={
          <SmallIconButton
            onClick={() => setAddModalOpen(true)}
            icon={Plus}
            variant="lime"
            size="sm"
            strokeWidth={3}
          />
        }
      />

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 px-4 pt-3">
        <button
          type="button"
          onClick={() => setActiveTab("expense")}
          className={cn(
            "rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-xs font-bold tactile-sm cursor-pointer",
            activeTab === "expense"
              ? "bg-sem-expense-surface text-sem-expense"
              : "bg-surface-card text-ink-muted"
          )}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("income")}
          className={cn(
            "rounded-[8px] border-[1.5px] border-ink-primary py-2.5 text-xs font-bold tactile-sm cursor-pointer",
            activeTab === "income"
              ? "bg-sem-income-surface text-sem-income"
              : "bg-surface-card text-ink-muted"
          )}
        >
          Pemasukan
        </button>
      </div>

      {/* Category List */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 pb-24">
        {activeCategories.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="Belum ada kategori"
            description="Tap ikon tambah di kanan atas untuk membuat kategori baru."
            bgColor="bg-[#E5F7FC]"
          />
        ) : (
          activeCategories.map((cat) => {
            const tok = getColorToken(cat.colorClass);
            const IconComp =
              (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[
                cat.icon || "Tag"
              ] ?? LucideIcons.Tag;

            return (
              <div
                key={cat.id}
                className="flex items-center gap-3 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3 shadow-brutal-sm"
              >
                {/* Icon Box */}
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary",
                    tok.surfaceClass
                  )}
                >
                  <IconComp size={20} strokeWidth={2.5} className={tok.inkClass} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-ink-primary truncate">{cat.name}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <SmallIconButton
                    onClick={() => setEditingCategory(cat)}
                    icon={Pencil}
                    variant="lime"
                    size="sm"
                  />
                  <SmallIconButton
                    onClick={() => setDeletingCategory(cat)}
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

      {/* Modals */}
      <CategoryFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={addCategory}
        defaultType={activeTab}
        mode="add"
      />

      {editingCategory && (
        <CategoryFormModal
          open={!!editingCategory}
          onClose={() => setEditingCategory(null)}
          onSave={async (data: Omit<Category, "id" | "updatedAt">) => {
            if (editingCategory.id) {
              await updateCategory(editingCategory.id, data);
            }
          }}
          initialData={editingCategory}
          mode="edit"
        />
      )}

      <ConfirmModal
        open={!!deletingCategory}
        title="Hapus Kategori"
        message={`Yakin ingin menghapus kategori "${deletingCategory?.name}"? Transaksi lama yang menggunakan kategori ini akan dipindahkan ke kategori Lainnya.`}
        confirmLabel="Hapus"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingCategory(null)}
      />
    </div>
  );
}
