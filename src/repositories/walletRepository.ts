import { db, type Wallet } from "@/db/db";
import { computeWalletDeltaInTx } from "@/lib/ledgerService";
import {
  sanitizeWalletCreateInput,
  sanitizeWalletUpdateInput,
  type WalletCreateInput,
  type WalletUpdateInput,
} from "@/lib/validation";

// ─── Wallet Repository ────────────────────────────────────────────────────────
// Pure async functions — NO React hooks or JSX allowed here.

export const walletRepository = {
  /**
   * Get wallets (active only by default)
   */
  async getAll(options?: { includeArchived?: boolean }): Promise<Wallet[]> {
    const all = await db.wallets.toArray();
    if (options?.includeArchived) return all;
    return all.filter((w) => !w.isArchived);
  },

  /**
   * Get wallet by ID
   */
  async getById(id: string): Promise<Wallet | undefined> {
    return db.wallets.get(id);
  },

  /**
   * Add a new wallet with UUID and validated initialBalance
   */
  async add(wallet: WalletCreateInput): Promise<string> {
    const clean = sanitizeWalletCreateInput(wallet);
    const newWallet: Wallet = {
      ...clean,
      id: crypto.randomUUID(),
      updatedAt: Date.now(),
    };
    await db.wallets.add(newWallet);
    return newWallet.id;
  },

  /**
   * Update wallet metadata and/or reconcile target balance atomically
   */
  async update(id: string, changes: WalletUpdateInput): Promise<number> {
    const clean = sanitizeWalletUpdateInput(changes);

    return db.transaction("rw", db.wallets, db.transactions, async () => {
      const wallet = await db.wallets.get(id);
      if (!wallet) {
        throw new Error("Dompet tidak ditemukan.");
      }

      const now = Date.now();
      const updatePayload: Partial<Wallet> = {
        updatedAt: now,
      };

      if (clean.name !== undefined) updatePayload.name = clean.name;
      if (clean.currency !== undefined) updatePayload.currency = clean.currency;
      if (clean.colorClass !== undefined) updatePayload.colorClass = clean.colorClass;
      if (clean.isArchived !== undefined) updatePayload.isArchived = clean.isArchived;

      if (clean.targetBalance !== undefined) {
        const delta = await computeWalletDeltaInTx(id);
        updatePayload.initialBalance = clean.targetBalance - delta;
        updatePayload.balance = clean.targetBalance;
        updatePayload.lastReconciledAt = now;
      }

      return db.wallets.update(id, updatePayload);
    });
  },

  /**
   * Archive wallet if it has transaction history; hard-delete only if unused.
   */
  async removeOrArchive(id: string): Promise<{ mode: "archived" | "deleted"; txCount: number }> {
    return db.transaction("rw", db.wallets, db.transactions, async () => {
      const [c1, c2, c3] = await Promise.all([
        db.transactions.where("walletId").equals(id).count(),
        db.transactions.where("fromWalletId").equals(id).count(),
        db.transactions.where("toWalletId").equals(id).count(),
      ]);
      const txCount = c1 + c2 + c3;

      if (txCount > 0) {
        await db.wallets.update(id, {
          isArchived: true,
          updatedAt: Date.now(),
        });
        return { mode: "archived", txCount };
      }

      await db.wallets.delete(id);
      return { mode: "deleted", txCount: 0 };
    });
  },

  /**
   * Restore an archived wallet
   */
  async unarchive(id: string): Promise<void> {
    await db.wallets.update(id, {
      isArchived: false,
      updatedAt: Date.now(),
    });
  },

  /**
   * Backward-compatible remove wrapper
   */
  async remove(id: string): Promise<{ mode: "archived" | "deleted"; txCount: number }> {
    return this.removeOrArchive(id);
  },

  /**
   * Calculate total balance across all active wallets
   */
  async getTotalBalance(): Promise<number> {
    const wallets = await this.getAll();
    return wallets.reduce((sum, w) => sum + (w.balance ?? 0), 0);
  },
};
