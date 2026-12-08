import { db, type Category } from "@/db/db";
import { getFallbackCategoryName } from "@/lib/migrationHelpers";
import {
  sanitizeCategoryCreateInput,
  sanitizeCategoryUpdateInput,
} from "@/lib/validation";

export const categoryRepository = {
  /**
   * Get all categories
   */
  async getAll(): Promise<Category[]> {
    return db.categories.toArray();
  },

  /**
   * Add a new category with UUID after validation & duplicate check
   */
  async add(category: Omit<Category, "id" | "updatedAt">): Promise<string> {
    const clean = sanitizeCategoryCreateInput(category);
    const normalizedName = clean.name.toLowerCase();

    const duplicate = await db.categories
      .filter((c) => c.type === clean.type && c.name.trim().toLowerCase() === normalizedName)
      .first();

    if (duplicate) {
      throw new Error(`Kategori "${clean.name}" sudah ada.`);
    }

    const newCat: Category = {
      ...clean,
      id: crypto.randomUUID(),
      updatedAt: Date.now(),
    };
    await db.categories.add(newCat);
    return newCat.id;
  },

  /**
   * Update a category after validation & duplicate check
   */
  async update(
    id: string,
    changes: Partial<Omit<Category, "id" | "updatedAt">>
  ): Promise<number> {
    const clean = sanitizeCategoryUpdateInput(changes);

    const current = await db.categories.get(id);
    if (!current) {
      throw new Error("Kategori tidak ditemukan.");
    }

    const targetType = clean.type ?? current.type;
    const targetName = (clean.name ?? current.name).trim().toLowerCase();

    const duplicate = await db.categories
      .filter(
        (c) =>
          c.id !== id &&
          c.type === targetType &&
          c.name.trim().toLowerCase() === targetName
      )
      .first();

    if (duplicate) {
      throw new Error(`Kategori "${clean.name ?? current.name}" sudah ada.`);
    }

    return db.categories.update(id, {
      ...clean,
      updatedAt: Date.now(),
    });
  },

  /**
   * Delete category: reassigns existing transactions to fallback "Lainnya (...)"
   * and updates/removes affected budgets inside a single transaction.
   */
  async remove(id: string): Promise<{ reassignedCount: number }> {
    return db.transaction("rw", db.categories, db.transactions, db.budgets, async () => {
      const cat = await db.categories.get(id);
      if (!cat) return { reassignedCount: 0 };

      const fallbackName = getFallbackCategoryName(cat.type);
      const txCount = await db.transactions.where("categoryId").equals(id).count();

      if (cat.name.trim().toLowerCase() === fallbackName.toLowerCase() && txCount > 0) {
        throw new Error(
          `Kategori default "${cat.name}" tidak dapat dihapus karena masih digunakan oleh ${txCount} transaksi.`
        );
      }

      let reassignedCount = 0;
      if (txCount > 0) {
        let fallback = await db.categories
          .filter(
            (c) =>
              c.id !== id &&
              c.type === cat.type &&
              c.name.trim().toLowerCase() === fallbackName.toLowerCase()
          )
          .first();

        if (!fallback) {
          const newFallback: Category = {
            id: crypto.randomUUID(),
            name: fallbackName,
            type: cat.type,
            icon: cat.type === "income" ? "PlusCircle" : "MinusCircle",
            colorClass: cat.type === "income" ? "brutal-cyan" : "brutal-black",
            updatedAt: Date.now(),
          };
          await db.categories.add(newFallback);
          fallback = newFallback;
        }

        await db.transactions
          .where("categoryId")
          .equals(id)
          .modify({ categoryId: fallback.id, updatedAt: Date.now() });
        reassignedCount = txCount;
      }

      const affectedBudgets = await db.budgets
        .filter((b) => b.categoryIds.includes(id))
        .toArray();

      for (const b of affectedBudgets) {
        const newIds = b.categoryIds.filter((cId) => cId !== id);
        if (newIds.length === 0) {
          await db.budgets.delete(b.id);
        } else {
          await db.budgets.update(b.id, {
            categoryIds: newIds,
            updatedAt: Date.now(),
          });
        }
      }

      await db.categories.delete(id);
      return { reassignedCount };
    });
  },
};
