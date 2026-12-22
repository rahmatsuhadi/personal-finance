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
   * Add a new wallet with UUID, validated initialBalance, and single-primary invariant.
   */
  async add(wallet: WalletCreateInput): Promise<string> {
    const clean = sanitizeWalletCreateInput(wallet);

    return db.transaction("rw", db.wallets, async () => {
      const now = Date.now();
      const existing = await db.wallets.toArray();
      const activeWallets = existing.filter((w) => !w.isArchived);
      const shouldBePrimary = clean.isPrimary === true || activeWallets.length === 0;

      if (shouldBePrimary) {
        for (const w of existing) {
          if (w.isPrimary) {
            await db.wallets.update(w.id, { isPrimary: false, updatedAt: now });
          }
        }
      }

      const newWallet: Wallet = {
        ...clean,
        isPrimary: shouldBePrimary,
        id: crypto.randomUUID(),
        updatedAt: now,
      };
      await db.wallets.add(newWallet);
      return newWallet.id;
    });
  },

  /**
   * Update wallet metadata, primary flag, and/or reconcile target balance atomically.
   */
  async update(id: string, changes: WalletUpdateInput): Promise<number> {
    const clean = sanitizeWalletUpdateInput(changes);

    return db.transaction("rw", db.wallets, db.transactions, async () => {
      const all = await db.wallets.toArray();
      const wallet = all.find((w) => w.id === id);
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

      const nextArchived = clean.isArchived ?? Boolean(wallet.isArchived);

      if (nextArchived) {
        updatePayload.isPrimary = false;
        if (wallet.isPrimary) {
          const fallback = all.find((w) => w.id !== id && !w.isArchived);
          if (fallback) {
            await db.wallets.update(fallback.id, { isPrimary: true, updatedAt: now });
          }
        }
      } else if (clean.isPrimary === true) {
        for (const w of all) {
          if (w.id !== id && w.isPrimary) {
            await db.wallets.update(w.id, { isPrimary: false, updatedAt: now });
          }
        }
        updatePayload.isPrimary = true;
      } else if (clean.isPrimary === false && wallet.isPrimary) {
        const fallback = all.find((w) => w.id !== id && !w.isArchived);
        if (fallback) {
          await db.wallets.update(fallback.id, { isPrimary: true, updatedAt: now });
          updatePayload.isPrimary = false;
        } else {
          updatePayload.isPrimary = true;
        }
      }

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
   * Explicitly promote an active wallet to be the single primary wallet.
   */
  async setPrimary(id: string): Promise<void> {
    await db.transaction("rw", db.wallets, async () => {
      const all = await db.wallets.toArray();
      const target = all.find((w) => w.id === id);
      if (!target) {
        throw new Error("Dompet tidak ditemukan.");
      }
      if (target.isArchived) {
        throw new Error("Dompet arsip tidak dapat dijadikan dompet utama.");
      }

      const now = Date.now();
      for (const w of all) {
        if (w.id !== id && w.isPrimary) {
          await db.wallets.update(w.id, { isPrimary: false, updatedAt: now });
        }
      }

      if (!target.isPrimary) {
        await db.wallets.update(id, { isPrimary: true, updatedAt: now });
      }
    });
  },

  /**
   * Archive wallet if it has transaction history; hard-delete only if unused.
   * Promotes the next active wallet if the removed wallet was primary.
   */
  async removeOrArchive(id: string): Promise<{ mode: "archived" | "deleted"; txCount: number }> {
    return db.transaction("rw", db.wallets, db.transactions, async () => {
      const target = await db.wallets.get(id);
      const wasPrimary = Boolean(target?.isPrimary);
      const now = Date.now();

      const [c1, c2, c3] = await Promise.all([
        db.transactions.where("walletId").equals(id).count(),
        db.transactions.where("fromWalletId").equals(id).count(),
        db.transactions.where("toWalletId").equals(id).count(),
      ]);
      const txCount = c1 + c2 + c3;

      let result: { mode: "archived" | "deleted"; txCount: number };
      if (txCount > 0) {
        await db.wallets.update(id, {
          isArchived: true,
          isPrimary: false,
          updatedAt: now,
        });
        result = { mode: "archived", txCount };
      } else {
        await db.wallets.delete(id);
        result = { mode: "deleted", txCount: 0 };
      }

      if (wasPrimary) {
        const remaining = await db.wallets.toArray();
        const nextPrimary = remaining.find((w) => !w.isArchived && w.id !== id);
        if (nextPrimary) {
          await db.wallets.update(nextPrimary.id, { isPrimary: true, updatedAt: now });
        }
      }

      return result;
    });
  },

  /**
   * Restore an archived wallet; becomes primary if no other active primary exists.
   */
  async unarchive(id: string): Promise<void> {
    await db.transaction("rw", db.wallets, async () => {
      const all = await db.wallets.toArray();
      const hasActivePrimary = all.some(
        (w) => w.id !== id && !w.isArchived && Boolean(w.isPrimary)
      );
      await db.wallets.update(id, {
        isArchived: false,
        isPrimary: !hasActivePrimary,
        updatedAt: Date.now(),
      });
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
