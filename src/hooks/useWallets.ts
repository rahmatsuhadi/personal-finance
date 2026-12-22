import { useState, useEffect, useCallback, useMemo } from "react";
import { liveQuery } from "dexie";
import { db, type Wallet } from "@/db/db";
import { walletRepository } from "@/repositories/walletRepository";
import { reconcileAllWallets, reconcileWalletBalance } from "@/lib/ledgerService";
import type { WalletCreateInput, WalletUpdateInput } from "@/lib/validation";

// ─── useWallets Hook ──────────────────────────────────────────────────────────

export function useWallets() {
  const [allWallets, setAllWallets] = useState<Wallet[]>([]);
  const [incomeTotal, setIncomeTotal] = useState(0);
  const [expenseTotal, setExpenseTotal] = useState(0);

  useEffect(() => {
    const sub = liveQuery(() => walletRepository.getAll({ includeArchived: true })).subscribe({
      next: (data) => setAllWallets(data),
      error: (e) => console.error("[useWallets:wallets]", e),
    });
    return () => sub.unsubscribe();
  }, []);

  useEffect(() => {
    const sub = liveQuery(() =>
      db.transactions
        .filter((t) => t.type === "income")
        .toArray()
        .then((txs) => txs.reduce((sum, t) => sum + t.amount, 0))
    ).subscribe({
      next: (v) => setIncomeTotal(v),
      error: () => {},
    });
    return () => sub.unsubscribe();
  }, []);

  useEffect(() => {
    const sub = liveQuery(() =>
      db.transactions
        .filter((t) => t.type === "expense")
        .toArray()
        .then((txs) => txs.reduce((sum, t) => sum + t.amount, 0))
    ).subscribe({
      next: (v) => setExpenseTotal(v),
      error: () => {},
    });
    return () => sub.unsubscribe();
  }, []);

  const wallets = useMemo(
    () =>
      allWallets
        .filter((w) => !w.isArchived)
        .sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0)),
    [allWallets]
  );
  const primaryWallet = useMemo(
    () => wallets.find((w) => w.isPrimary) ?? wallets[0] ?? null,
    [wallets]
  );
  const archivedWallets = useMemo(() => allWallets.filter((w) => Boolean(w.isArchived)), [allWallets]);
  const totalBalance = useMemo(
    () => wallets.reduce((sum, w) => sum + (w.balance ?? 0), 0),
    [wallets]
  );

  const addWallet = useCallback(async (wallet: WalletCreateInput) => {
    await walletRepository.add(wallet);
  }, []);

  const updateWallet = useCallback(async (id: string, changes: WalletUpdateInput) => {
    await walletRepository.update(id, changes);
  }, []);

  const setPrimaryWallet = useCallback(async (id: string) => {
    await walletRepository.setPrimary(id);
  }, []);

  const removeWallet = useCallback(async (id: string) => {
    return walletRepository.removeOrArchive(id);
  }, []);

  const unarchiveWallet = useCallback(async (id: string) => {
    await walletRepository.unarchive(id);
  }, []);

  return {
    wallets,
    primaryWallet,
    archivedWallets,
    allWallets,
    totalBalance,
    incomeTotal,
    expenseTotal,
    addWallet,
    updateWallet,
    setPrimaryWallet,
    removeWallet,
    unarchiveWallet,
    reconcileAllWallets,
    reconcileWalletBalance,
  };
}
