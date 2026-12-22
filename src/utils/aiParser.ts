import { db } from "@/db/db";
import { matchCategory, matchWallet } from "@/lib/ai/offline/entityExtractor";
import { isAnalyticalOrQueryIntent } from "@/lib/ai/offline/intentClassifier";
import type { ParsedTransaction } from "@/types";
import { format, subDays } from "date-fns";

export async function parseTransactionQuery(query: string): Promise<ParsedTransaction | null> {
  if (isAnalyticalOrQueryIntent(query)) return null;

  const q = query.toLowerCase().trim();

  // Deteksi kata kunci pengeluaran & pemasukan dengan batas kata ketat
  const isExpense = /\b(?:beli|bayar|makan|jajan|ngopi|pake|pakai|topup|top\s*up)\b/i.test(q);
  const isIncome = /\b(?:gaji|gajian|terima|dapat|bonus|pemasukan)\b/i.test(q);

  if (!isExpense && !isIncome) return null;

  // 1. Ekstraksi Nominal Angka
  let amount = 0;

  // Deteksi pola: angka diikuti "ribu", "rb", "k", "juta", "jt"
  const suffixMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(ribu|rb|k|juta|jt)\b/);
  if (suffixMatch) {
    const base = parseFloat(suffixMatch[1].replace(",", "."));
    const suffix = suffixMatch[2];
    if (suffix === "ribu" || suffix === "rb" || suffix === "k") {
      amount = Math.round(base * 1000);
    } else if (suffix === "juta" || suffix === "jt") {
      amount = Math.round(base * 1000000);
    }
  } else {
    const numMatches = q.match(/\b\d+[\d.,]*\b/g);
    if (numMatches) {
      const nonYearMatches = numMatches.filter((n) => {
        const val = parseInt(n.replace(/[.,]/g, ""), 10);
        return val < 2020 || val > 2035;
      });
      const targetMatch = nonYearMatches.length > 0 ? nonYearMatches[0] : numMatches[0];
      amount = parseInt(targetMatch.replace(/[.,]/g, ""), 10);
    }
  }

  // 2. Deteksi Tanggal Relatif (zona waktu lokal)
  const now = new Date();
  let txDate = format(now, "yyyy-MM-dd");
  const nDaysAgoMatch = q.match(/\b(\d+)\s*hari\s*lalu\b/);
  if (nDaysAgoMatch) {
    const n = Math.min(365, Math.max(1, parseInt(nDaysAgoMatch[1], 10)));
    txDate = format(subDays(now, n), "yyyy-MM-dd");
  } else if (/\b(?:kemarin|kmrn)\b/.test(q)) {
    txDate = format(subDays(now, 1), "yyyy-MM-dd");
  }

  // 3. Deteksi Dompet & Kategori dari Dexie
  const [allWallets, allCategories] = await Promise.all([
    db.wallets.toArray(),
    db.categories.toArray(),
  ]);
  const activeWallets = allWallets.filter((w) => !w.isArchived);
  const matchedWallet = matchWallet(query, activeWallets);
  const walletName =
    matchedWallet?.name ?? (activeWallets.length > 0 ? activeWallets[0].name : "Kas");

  const txType: "income" | "expense" = isIncome && !isExpense ? "income" : "expense";
  const typedCategories = allCategories.filter((c) => c.type === txType);
  const matchedCat = matchCategory(query, typedCategories);

  // 4. Ekstraksi Deskripsi
  let description = txType === "income" && q.includes("gaji") ? "Gaji Bulanan" : "Transaksi Otomatis";
  const actionMatch = q.match(/\b(beli|bayar|makan|jajan|ngopi|gaji|terima|dapat|bonus)\b/);
  if (actionMatch && actionMatch.index !== undefined) {
    const startIndex = actionMatch.index + actionMatch[0].length;
    const remainingText = q.slice(startIndex).trim();

    const stopWords = [
      /\b\d/,
      /\bsebesar\b/,
      /\bsebanyak\b/,
      /\b(?:pake|pakai)\b/,
      /\b(?:ke|di|dari)\s+dompet\b/,
      /\bhari\s+ini\b/,
      /\b(?:kemarin|kmrn)\b/,
    ];

    let cutIndex = remainingText.length;
    for (const pattern of stopWords) {
      const match = remainingText.match(pattern);
      if (match && match.index !== undefined && match.index < cutIndex) {
        cutIndex = match.index;
      }
    }

    const candidateDesc = remainingText.slice(0, cutIndex).trim();
    if (candidateDesc) {
      description = candidateDesc;
    } else if (actionMatch[0] === "ngopi") {
      description = "Ngopi";
    }
  }

  description = description.replace(/[,;.:\]\s]+$/, "");

  return {
    description: description.charAt(0).toUpperCase() + description.slice(1),
    amount: amount || 0,
    walletName,
    type: txType,
    date: txDate,
    category: matchedCat?.name,
  };
}
