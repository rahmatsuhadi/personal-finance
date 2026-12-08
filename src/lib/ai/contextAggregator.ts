import { db } from "@/db/db";

export interface LowTokenSnapshot {
  currentDate: string;
  wallets: Array<{ id: string; name: string; balance: number }>;
  categories: string[];
  recentTransactions: Array<{ date: string; type: string; amount: number; desc: string }>;
}

export async function getLowTokenSnapshot(): Promise<LowTokenSnapshot> {
  const [wallets, categories, recentTransactions] = await Promise.all([
    db.wallets.toArray(),
    db.categories.toArray(),
    db.transactions.orderBy("date").reverse().limit(10).toArray(),
  ]);

  const activeWallets = wallets.filter((w) => !w.isArchived);

  return {
    currentDate: new Date().toISOString().split("T")[0],
    wallets: activeWallets.map((w) => ({ id: w.id, name: w.name, balance: w.balance })),
    categories: categories.map((c) => c.name),
    recentTransactions: recentTransactions.map((t) => ({
      date: t.date,
      type: t.type,
      amount: t.amount,
      desc: t.description || "",
    })),
  };
}

export async function getWeeklyExpenseAggregate(): Promise<Record<string, number>> {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const limitDateString = oneWeekAgo.toISOString().split("T")[0];

  const [recentExpenses, categories] = await Promise.all([
    db.transactions
      .where("date")
      .aboveOrEqual(limitDateString)
      .filter((t) => t.type === "expense")
      .toArray(),
    db.categories.toArray(),
  ]);

  const catNameById = new Map(categories.map((c) => [c.id, c.name]));

  const aggregate: Record<string, number> = {};
  for (const t of recentExpenses) {
    const cat = (t.categoryId ? catNameById.get(t.categoryId) : undefined) ?? "Lainnya";
    aggregate[cat] = (aggregate[cat] || 0) + t.amount;
  }
  return aggregate;
}
