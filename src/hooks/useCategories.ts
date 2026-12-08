import { useState, useEffect, useCallback, useMemo } from "react";
import { liveQuery } from "dexie";
import { categoryRepository } from "@/repositories/categoryRepository";
import type { Category, Transaction } from "@/db/db";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const sub = liveQuery(() => categoryRepository.getAll()).subscribe({
      next: (data) => setCategories(data),
      error: (e) => console.error("[useCategories]", e),
    });
    return () => sub.unsubscribe();
  }, []);

  const incomeCategories = useMemo(
    () => categories.filter((c) => c.type === "income"),
    [categories]
  );
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense"),
    [categories]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const getCategoryName = useCallback(
    (categoryId?: string, type?: Transaction["type"]): string => {
      if (type === "transfer") return "Transfer";
      if (!categoryId) return "Tanpa Kategori";
      return categoryMap.get(categoryId)?.name ?? "Kategori Terhapus";
    },
    [categoryMap]
  );

  const addCategory = useCallback(async (category: Omit<Category, "id" | "updatedAt">) => {
    await categoryRepository.add(category);
  }, []);

  const updateCategory = useCallback(
    async (id: string, changes: Partial<Omit<Category, "id" | "updatedAt">>) => {
      await categoryRepository.update(id, changes);
    },
    []
  );

  const removeCategory = useCallback(async (id: string) => {
    return categoryRepository.remove(id);
  }, []);

  return {
    categories,
    categoryMap,
    getCategoryName,
    incomeCategories,
    expenseCategories,
    addCategory,
    updateCategory,
    removeCategory,
  };
}
