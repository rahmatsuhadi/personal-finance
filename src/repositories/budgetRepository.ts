import { db, type Budget } from "@/db/db";
import {
  sanitizeBudgetCreateInput,
  sanitizeBudgetUpdateInput,
} from "@/lib/validation";

export const budgetRepository = {
  /**
   * Get all budgets
   */
  async getAllBudgets(): Promise<Budget[]> {
    return db.budgets.toArray();
  },

  async getBudgetById(id: string): Promise<Budget | undefined> {
    return db.budgets.get(id);
  },

  async getBudgetByName(name: string): Promise<Budget | undefined> {
    const target = name.trim().toLowerCase();
    return db.budgets.filter((b) => b.name.trim().toLowerCase() === target).first();
  },

  /**
   * Add a new budget with UUID after validation
   */
  async addBudget(budget: Omit<Budget, "id" | "updatedAt">): Promise<string> {
    const clean = sanitizeBudgetCreateInput(budget);
    const existing = await this.getBudgetByName(clean.name);
    if (existing) {
      throw new Error("Anggaran dengan nama ini sudah ada.");
    }
    const newBudget: Budget = {
      ...clean,
      id: crypto.randomUUID(),
      updatedAt: Date.now(),
    };
    await db.budgets.add(newBudget);
    return newBudget.id;
  },

  /**
   * Update a budget after validation
   */
  async updateBudget(
    id: string,
    data: Partial<Omit<Budget, "id" | "updatedAt">>
  ): Promise<number> {
    const clean = sanitizeBudgetUpdateInput(data);
    if (clean.name) {
      const target = clean.name.trim().toLowerCase();
      const dup = await db.budgets
        .filter((b) => b.id !== id && b.name.trim().toLowerCase() === target)
        .first();
      if (dup) {
        throw new Error("Anggaran dengan nama ini sudah ada.");
      }
    }
    return db.budgets.update(id, {
      ...clean,
      updatedAt: Date.now(),
    });
  },

  /**
   * Hard-delete a budget
   */
  async deleteBudget(id: string): Promise<void> {
    await db.budgets.delete(id);
  },
};
