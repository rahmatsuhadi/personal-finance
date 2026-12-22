import { useState } from "react";
import { Plus, Pencil, Trash2, Tag, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  AppHeader,
  BrutalButton,
  ConfirmModal,
  SmallIconButton,
  EmptyState,
} from "@/components/atoms";
import { CategoryFormModal } from "@/components/molecules";
import { useCategories } from "@/hooks/useCategories";
import { getColorToken } from "@/lib/colorMap";
import { getFallbackCategoryName } from "@/lib/migrationHelpers";
import { cn } from "@/lib/utils";
import type { Category } from "@/db/db";

function isProtectedCategory(category: Category): boolean {
  const normalized = category.name.trim().toLowerCase();
  const fallbackName = getFallbackCategoryName(category.type).trim().toLowerCase();
  return normalized === "lainnya" || normalized === fallbackName;
}

export function CategoryListScreen() {
  const navigate = useNavigate();
  const {
    incomeCategories,
    expenseCategories,
    addCategory,
    updateCategory,
    removeCategory,
  } = useCategories();
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const activeCategories =
    activeTab === "expense" ? expenseCategories : incomeCategories;

  async function handleDeleteConfirm() {
    if (deletingCategory?.id) {
      try {
        const res = await removeCategory(deletingCategory.id);
        if (res.reassignedCount > 0) {
          toast.success(
            `Kategori dihapus. ${res.reassignedCount} transaksi dipindahkan ke "Lainnya".`
          );
        } else {
          toast.success("Kategori berhasil dihapus.");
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
        title="Kelola kategori"
        onBack={() => navigate(-1)}
        action={
          <BrutalButton
            variant="primary"
            size="sm"
            onClick={() => setAddModalOpen(true)}
            className="whitespace-nowrap"
          >
            <Plus size={13} strokeWidth={2.5} />
            Tambah
          </BrutalButton>
        }
      />

      {/* Segmented Switch */}
      <div className="px-4 pt-3">
        <div
          role="tablist"
          aria-label="Tipe kategori"
          className="grid grid-cols-2 gap-1 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "expense"}
            onClick={() => setActiveTab("expense")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-[6px] py-2 text-xs cursor-pointer transition-colors",
              activeTab === "expense"
                ? "border border-ink-primary bg-surface-sand font-bold text-ink-primary"
                : "border border-transparent font-semibold text-ink-muted tactile-flat"
            )}
          >
            <span className="h-2 w-2 rounded-[2px] bg-sem-expense shrink-0" />
            <span>Pengeluaran ({expenseCategories.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "income"}
            onClick={() => setActiveTab("income")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-[6px] py-2 text-xs cursor-pointer transition-colors",
              activeTab === "income"
                ? "border border-ink-primary bg-surface-sand font-bold text-ink-primary"
                : "border border-transparent font-semibold text-ink-muted tactile-flat"
            )}
          >
            <span className="h-2 w-2 rounded-[2px] bg-sem-income shrink-0" />
            <span>Pemasukan ({incomeCategories.length})</span>
          </button>
        </div>
      </div>

      {/* Category Ledger */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-24 flex flex-col gap-3">
        {activeCategories.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="Belum ada kategori"
            description="Ketuk tombol Tambah di kanan atas untuk membuat kategori baru."
            bgColor="bg-surface-sand"
          />
        ) : (
          <div className="rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider overflow-hidden">
            {activeCategories.map((cat) => {
              const tok = getColorToken(cat.colorClass);
              const IconComp =
                (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[
                  cat.icon || "Tag"
                ] ?? LucideIcons.Tag;
              const isProtected = isProtectedCategory(cat);

              return (
                <div
                  key={cat.id}
                  className="flex items-center gap-3 px-3.5 py-3 bg-surface-card"
                >
                  {/* Sharp 4px Color Bar */}
                  <div
                    className="w-1 self-stretch shrink-0 rounded-none"
                    style={{ backgroundColor: tok.accentHex }}
                  />

                  {/* Flat Lucide Icon */}
                  <IconComp
                    size={18}
                    strokeWidth={2}
                    className="text-ink-primary shrink-0"
                  />

                  {/* Name */}
                  <p className="flex-1 min-w-0 text-sm font-bold text-ink-primary truncate">
                    {cat.name}
                  </p>

                  {/* Actions / Protected Chip */}
                  {isProtected ? (
                    <span className="shrink-0 rounded-[4px] border border-ink-primary bg-surface-sand px-1.5 py-0.5 text-[11px] font-semibold text-ink-primary">
                      Bawaan
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <SmallIconButton
                        type="button"
                        onClick={() => setEditingCategory(cat)}
                        icon={Pencil}
                        variant="white"
                        size="sm"
                        shadow={false}
                        aria-label={`Edit kategori ${cat.name}`}
                      />
                      <SmallIconButton
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        icon={Trash2}
                        variant="rose"
                        size="sm"
                        shadow={false}
                        aria-label={`Hapus kategori ${cat.name}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Deletion Note */}
        <div className="rounded-[8px] border border-ink-primary bg-surface-card px-3.5 py-3">
          <p className="text-xs font-bold text-ink-primary">
            Catatan penghapusan
          </p>
          <p className="text-[11px] font-medium text-ink-muted leading-relaxed mt-0.5">
            Transaksi pada kategori yang dihapus otomatis dipindahkan ke Lainnya
            agar saldo tetap akurat.
          </p>
        </div>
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
        title="Hapus kategori"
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
