import { db, type Transaction } from "@/db/db";
import { recomputeWalletsInTx } from "@/lib/ledgerService";
import { sanitizeTransactionInput } from "@/lib/validation";

// ─── Transaction Repository ───────────────────────────────────────────────────
// Pure async functions — NO React hooks or JSX allowed here.

function extractAffectedWalletIds(
  tx: Pick<Transaction, "walletId" | "fromWalletId" | "toWalletId">
): string[] {
  return [tx.walletId, tx.fromWalletId, tx.toWalletId].filter(
    (id): id is string => typeof id === "string" && id.length > 0
  );
}

async function assertReferencesExistInTx(
  tx: Omit<Transaction, "id" | "updatedAt">,
  existingAllowedWalletIds: Set<string> = new Set()
): Promise<void> {
  if (tx.type === "transfer") {
    const [fromW, toW] = await Promise.all([
      tx.fromWalletId ? db.wallets.get(tx.fromWalletId) : undefined,
      tx.toWalletId ? db.wallets.get(tx.toWalletId) : undefined,
    ]);
    if (!fromW) throw new Error("Dompet asal tidak ditemukan.");
    if (fromW.isArchived && !existingAllowedWalletIds.has(fromW.id)) {
      throw new Error(`Dompet asal "${fromW.name}" sedang diarsipkan.`);
    }
    if (!toW) throw new Error("Dompet tujuan tidak ditemukan.");
    if (toW.isArchived && !existingAllowedWalletIds.has(toW.id)) {
      throw new Error(`Dompet tujuan "${toW.name}" sedang diarsipkan.`);
    }
  } else {
    const [wallet, category] = await Promise.all([
      tx.walletId ? db.wallets.get(tx.walletId) : undefined,
      tx.categoryId ? db.categories.get(tx.categoryId) : undefined,
    ]);
    if (!wallet) throw new Error("Dompet tidak ditemukan.");
    if (wallet.isArchived && !existingAllowedWalletIds.has(wallet.id)) {
      throw new Error(`Dompet "${wallet.name}" sedang diarsipkan.`);
    }
    if (!category) throw new Error("Kategori tidak ditemukan.");
    if (category.type !== tx.type) {
      throw new Error(`Kategori "${category.name}" tidak cocok untuk transaksi ${tx.type}.`);
    }
  }
}

export const transactionRepository = {
  /**
   * Get all transactions, sorted newest first
   */
  async getAll(): Promise<Transaction[]> {
    return db.transactions
      .toArray()
      .then((txs) => txs.sort((a, b) => b.date.localeCompare(a.date)));
  },

  /**
   * Get transactions filtered by date range
   */
  async getByDateRange(from: string, to: string): Promise<Transaction[]> {
    return db.transactions
      .where("date")
      .between(from, to, true, true)
      .reverse()
      .toArray();
  },

  /**
   * Get transaction by ID
   */
  async getById(id: string): Promise<Transaction | undefined> {
    return db.transactions.get(id);
  },

  /**
   * Validate, sanitize, insert transaction, and recompute affected wallet balances atomically.
   */
  async add(transaction: Omit<Transaction, "id" | "updatedAt">): Promise<string> {
    const clean = sanitizeTransactionInput(transaction);

    return db.transaction("rw", db.transactions, db.wallets, db.categories, async () => {
      await assertReferencesExistInTx(clean);

      const newTx: Transaction = {
        ...clean,
        id: crypto.randomUUID(),
        updatedAt: Date.now(),
      };

      await db.transactions.add(newTx);
      await recomputeWalletsInTx(extractAffectedWalletIds(newTx));
      return newTx.id;
    });
  },

  /**
   * Validate, sanitize, replace transaction record cleanly (removing stale fields),
   * and recompute all old & new affected wallet balances atomically.
   */
  async update(id: string, changes: Omit<Transaction, "id" | "updatedAt">): Promise<number> {
    const clean = sanitizeTransactionInput(changes);

    return db.transaction("rw", db.transactions, db.wallets, db.categories, async () => {
      const old = await db.transactions.get(id);
      if (!old) {
        throw new Error("Transaksi tidak ditemukan.");
      }

      const oldWalletIds = new Set(extractAffectedWalletIds(old));
      await assertReferencesExistInTx(clean, oldWalletIds);

      const updatedTx: Transaction = {
        ...clean,
        id,
        updatedAt: Date.now(),
      };

      // Use put() so stale fields from a previous transaction type are completely purged
      await db.transactions.put(updatedTx);
      await recomputeWalletsInTx([
        ...extractAffectedWalletIds(old),
        ...extractAffectedWalletIds(updatedTx),
      ]);
      return 1;
    });
  },

  /**
   * Hard-delete a transaction and recompute affected wallet balances atomically.
   */
  async remove(id: string): Promise<void> {
    await db.transaction("rw", db.transactions, db.wallets, async () => {
      const old = await db.transactions.get(id);
      if (!old) return;

      await db.transactions.delete(id);
      await recomputeWalletsInTx(extractAffectedWalletIds(old));
    });
  },
};
