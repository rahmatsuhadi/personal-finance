import { db, type Transaction } from "@/db/db";
import { computeAllLedgerDeltas } from "@/lib/migrationHelpers";

/**
 * Compute ledger delta for a single wallet inside an active Dexie transaction.
 */
export async function computeWalletDeltaInTx(walletId: string): Promise<number> {
  const [byWallet, byFrom, byTo] = await Promise.all([
    db.transactions.where("walletId").equals(walletId).toArray(),
    db.transactions.where("fromWalletId").equals(walletId).toArray(),
    db.transactions.where("toWalletId").equals(walletId).toArray(),
  ]);

  // Deduplicate by transaction ID in case of legacy/anomalous overlapping fields
  const txMap = new Map<string, Transaction>();
  for (const tx of byWallet) txMap.set(tx.id, tx);
  for (const tx of byFrom) txMap.set(tx.id, tx);
  for (const tx of byTo) txMap.set(tx.id, tx);

  let delta = 0;
  for (const tx of txMap.values()) {
    const amount = Number.isFinite(tx.amount) ? tx.amount : 0;
    const fee = Number.isFinite(tx.transferFee) ? (tx.transferFee ?? 0) : 0;

    if (tx.type === "income" && tx.walletId === walletId) {
      delta += amount;
    } else if (tx.type === "expense" && tx.walletId === walletId) {
      delta -= amount;
    } else if (tx.type === "transfer") {
      if (tx.fromWalletId === walletId) {
        delta -= amount + fee;
      }
      if (tx.toWalletId === walletId) {
        delta += amount;
      }
    }
  }

  return delta;
}

/**
 * Recompute and persist `balance = initialBalance + sum(ledger)` for all given wallet IDs.
 * Must be called inside an active Dexie "rw" transaction covering wallets & transactions.
 */
export async function recomputeWalletsInTx(walletIds: string[]): Promise<void> {
  const uniqueIds = Array.from(new Set(walletIds.filter(Boolean)));
  const now = Date.now();

  for (const wid of uniqueIds) {
    const wallet = await db.wallets.get(wid);
    if (!wallet) continue;

    const delta = await computeWalletDeltaInTx(wid);
    const initialBalance = Number.isFinite(wallet.initialBalance) ? wallet.initialBalance : 0;
    const nextBalance = initialBalance + delta;

    await db.wallets.update(wid, {
      initialBalance,
      balance: nextBalance,
      updatedAt: now,
    });
  }
}

export interface ReconcileAllResult {
  checked: number;
  fixed: Array<{
    id: string;
    name: string;
    before: number;
    after: number;
  }>;
}

/**
 * Recompute every wallet's balance from `initialBalance + sum(all transactions)` atomically.
 */
export async function reconcileAllWallets(): Promise<ReconcileAllResult> {
  return db.transaction("rw", db.wallets, db.transactions, async () => {
    const [wallets, transactions] = await Promise.all([
      db.wallets.toArray(),
      db.transactions.toArray(),
    ]);

    const deltas = computeAllLedgerDeltas(transactions);
    const fixed: ReconcileAllResult["fixed"] = [];
    const now = Date.now();

    for (const wallet of wallets) {
      const delta = deltas.get(wallet.id) ?? 0;
      const initialBalance = Number.isFinite(wallet.initialBalance) ? wallet.initialBalance : 0;
      const expectedBalance = initialBalance + delta;
      const currentBalance = Number.isFinite(wallet.balance) ? wallet.balance : 0;

      if (expectedBalance !== currentBalance || !Number.isFinite(wallet.initialBalance)) {
        await db.wallets.update(wallet.id, {
          initialBalance,
          balance: expectedBalance,
          lastReconciledAt: now,
          updatedAt: now,
        });
        fixed.push({
          id: wallet.id,
          name: wallet.name,
          before: currentBalance,
          after: expectedBalance,
        });
      }
    }

    return {
      checked: wallets.length,
      fixed,
    };
  });
}

/**
 * Reconcile a single wallet to match a real-world balance by adjusting `initialBalance`.
 */
export async function reconcileWalletBalance(
  walletId: string,
  targetRealBalance: number
): Promise<{ before: number; after: number; diff: number }> {
  if (!Number.isFinite(targetRealBalance)) {
    throw new Error("Target saldo rekonsiliasi harus berupa angka valid.");
  }

  return db.transaction("rw", db.wallets, db.transactions, async () => {
    const wallet = await db.wallets.get(walletId);
    if (!wallet) {
      throw new Error("Dompet tidak ditemukan.");
    }

    const delta = await computeWalletDeltaInTx(walletId);
    const before = wallet.balance ?? 0;
    const now = Date.now();

    await db.wallets.update(walletId, {
      initialBalance: targetRealBalance - delta,
      balance: targetRealBalance,
      lastReconciledAt: now,
      updatedAt: now,
    });

    return {
      before,
      after: targetRealBalance,
      diff: targetRealBalance - before,
    };
  });
}
