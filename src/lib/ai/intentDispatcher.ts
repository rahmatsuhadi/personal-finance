import { db, type Transaction } from "@/db/db";
import { format } from "date-fns";
import { resolveCategoryId } from "@/lib/migrationHelpers";
import { transactionRepository } from "@/repositories/transactionRepository";

export interface AddTxIntentData {
  type: "income" | "expense" | "transfer";
  amount: number;
  description: string;
  category?: string;
  date?: string;
  walletName?: string;
  fromWalletName?: string;
  toWalletName?: string;
}

export interface IntentPayload {
  type: "ADD_TX";
  data: AddTxIntentData;
}

function getLevenshteinDistance(a: string, b: string): number {
  const tmp: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    tmp[i] = [i];
  }
  for (let j = 0; j <= b.length; j++) {
    tmp[0][j] = j;
  }
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      tmp[i][j] = Math.min(
        tmp[i - 1][j] + 1,
        tmp[i][j - 1] + 1,
        tmp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return tmp[a.length][b.length];
}

export function fuzzyMatch(input: string, targets: string[]): string | null {
  if (!input) return null;
  const cleanInput = input.trim().toLowerCase();

  // 1. Check exact match (case insensitive)
  for (const target of targets) {
    if (target.trim().toLowerCase() === cleanInput) {
      return target;
    }
  }

  // 2. Check substring match
  for (const target of targets) {
    const cleanTarget = target.trim().toLowerCase();
    if (cleanTarget.includes(cleanInput) || cleanInput.includes(cleanTarget)) {
      return target;
    }
  }

  // 3. Levenshtein fallback (allow up to 2 edits)
  let bestMatch: string | null = null;
  let minDistance = Infinity;

  for (const target of targets) {
    const distance = getLevenshteinDistance(cleanInput, target.trim().toLowerCase());
    if (distance < minDistance && distance <= 2) {
      minDistance = distance;
      bestMatch = target;
    }
  }

  return bestMatch;
}

export async function dispatchIntent(
  intent: IntentPayload
): Promise<{ id: string; transaction: Omit<Transaction, "id" | "updatedAt"> }> {
  if (intent.type !== "ADD_TX") {
    throw new Error(`Unsupported intent type: ${intent.type}`);
  }

  const { data } = intent;

  const [allWallets, categories] = await Promise.all([
    db.wallets.toArray(),
    db.categories.toArray(),
  ]);

  const activeWallets = allWallets.filter((w) => !w.isArchived);
  if (activeWallets.length === 0) {
    throw new Error("Belum ada dompet aktif. Tambahkan dompet terlebih dahulu.");
  }

  const walletNames = activeWallets.map((w) => w.name);
  const txDate = data.date || format(new Date(), "yyyy-MM-dd");

  let tx: Omit<Transaction, "id" | "updatedAt">;

  if (data.type === "transfer") {
    const matchedFrom = data.fromWalletName ? fuzzyMatch(data.fromWalletName, walletNames) : null;
    const matchedTo = data.toWalletName ? fuzzyMatch(data.toWalletName, walletNames) : null;

    const fromW = matchedFrom ? activeWallets.find((w) => w.name === matchedFrom) : null;
    const toW = matchedTo ? activeWallets.find((w) => w.name === matchedTo) : null;

    if (!fromW || !toW) {
      throw new Error("Dompet asal atau tujuan transfer tidak ditemukan.");
    }

    tx = {
      type: "transfer",
      amount: data.amount,
      description: data.description || "Transfer AI",
      date: txDate,
      fromWalletId: fromW.id,
      toWalletId: toW.id,
      transferFee: 0,
    };
  } else {
    const matchedWallet = data.walletName ? fuzzyMatch(data.walletName, walletNames) : null;
    const wallet = (matchedWallet ? activeWallets.find((w) => w.name === matchedWallet) : null) ?? activeWallets[0];

    const categoryId = resolveCategoryId(data.category, data.type, categories);
    if (!categoryId) {
      throw new Error("Kategori transaksi tidak tersedia.");
    }

    tx = {
      type: data.type,
      amount: data.amount,
      description: data.description || "Transaksi AI",
      categoryId,
      walletId: wallet.id,
      date: txDate,
    };
  }

  const id = await transactionRepository.add(tx);
  return { id, transaction: tx };
}
