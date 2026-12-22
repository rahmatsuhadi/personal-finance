import type { Budget, Category, Transaction, TransactionItem, Wallet } from "@/db/db";

export function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as T;
}

export function getFallbackCategoryName(type: "income" | "expense"): string {
  return type === "income" ? "Lainnya (Pemasukan)" : "Lainnya (Pengeluaran)";
}

/**
 * Resolve category string name or UUID to a valid Category UUID of matching type.
 * Order: exact UUID -> exact name -> case-insensitive name -> substring/prefix -> fallback "Lainnya (...)".
 */
export function resolveCategoryId(
  rawNameOrId: string | undefined,
  txType: "income" | "expense",
  categories: Category[]
): string | undefined {
  const sameType = categories.filter((c) => c.type === txType);
  if (sameType.length === 0) return undefined;

  const trimmed = rawNameOrId?.trim() ?? "";
  if (trimmed) {
    // 1. Exact UUID match
    const byId = sameType.find((c) => c.id === trimmed);
    if (byId) return byId.id;

    // 2. Exact name match
    const byExactName = sameType.find((c) => c.name === trimmed);
    if (byExactName) return byExactName.id;

    // 3. Case-insensitive name match
    const lower = trimmed.toLowerCase();
    const byLowerName = sameType.find((c) => c.name.trim().toLowerCase() === lower);
    if (byLowerName) return byLowerName.id;

    // 4. Prefix / substring match (e.g. "Kesehatan" -> "Kesehatan dan perawat")
    const byPrefix = sameType.find((c) => {
      const target = c.name.trim().toLowerCase();
      return target.startsWith(lower) || lower.startsWith(target);
    });
    if (byPrefix) return byPrefix.id;

    const bySubstring = sameType.find((c) => {
      const target = c.name.trim().toLowerCase();
      return target.includes(lower) || lower.includes(target);
    });
    if (bySubstring) return bySubstring.id;
  }

  // 5. Fallback category
  const fallbackName = getFallbackCategoryName(txType);
  const fallback = sameType.find((c) => c.name === fallbackName);
  return fallback?.id ?? sameType[0]?.id;
}

export function computeAllLedgerDeltas(
  transactions: Array<
    Pick<Transaction, "type" | "amount" | "walletId" | "fromWalletId" | "toWalletId" | "transferFee">
  >
): Map<string, number> {
  const deltas = new Map<string, number>();

  const addDelta = (walletId: string | undefined, amount: number) => {
    if (!walletId || !Number.isFinite(amount)) return;
    deltas.set(walletId, (deltas.get(walletId) ?? 0) + amount);
  };

  for (const tx of transactions) {
    const amount = Number.isFinite(tx.amount) ? tx.amount : 0;
    const fee = Number.isFinite(tx.transferFee) ? (tx.transferFee ?? 0) : 0;

    if (tx.type === "income") {
      addDelta(tx.walletId, amount);
    } else if (tx.type === "expense") {
      addDelta(tx.walletId, -amount);
    } else if (tx.type === "transfer") {
      addDelta(tx.fromWalletId, -(amount + fee));
      addDelta(tx.toWalletId, amount);
    }
  }

  return deltas;
}

function ensureFallbackCategories(categories: Category[], now: number): {
  categories: Category[];
  created: string[];
} {
  const next = categories.map((c) => stripUndefined({ ...c }));
  const created: string[] = [];

  const required: Array<{ name: string; type: "income" | "expense"; icon: string; colorClass: string }> = [
    { name: "Lainnya (Pemasukan)", type: "income", icon: "PlusCircle", colorClass: "brutal-cyan" },
    { name: "Lainnya (Pengeluaran)", type: "expense", icon: "MinusCircle", colorClass: "brutal-black" },
  ];

  for (const req of required) {
    const exists = next.some(
      (c) => c.type === req.type && c.name.trim().toLowerCase() === req.name.toLowerCase()
    );
    if (!exists) {
      next.push({
        id: crypto.randomUUID(),
        name: req.name,
        type: req.type,
        icon: req.icon,
        colorClass: req.colorClass,
        updatedAt: now,
      });
      created.push(`Kategori fallback "${req.name}" ditambahkan.`);
    }
  }

  return { categories: next, created };
}

export interface LegacyDatasetInput {
  wallets: any[];
  categories: any[];
  transactions: any[];
  budgets: any[];
}

export interface MigratedDatasetResult {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  repairs: string[];
}

/**
 * Migrate a v7 (or partially v8) dataset to strict v8 shape:
 * - Resolves category string names -> UUID categoryId
 * - Strips irrelevant fields per transaction type and strips undefined properties
 * - Back-calculates wallet.initialBalance when absent and recomputes wallet.balance from ledger
 * - Cleans dangling categoryIds on budgets
 */
export function migrateDatasetV7ToV8(input: LegacyDatasetInput): MigratedDatasetResult {
  const now = Date.now();
  const repairs: string[] = [];

  const rawCategories: Category[] = (input.categories ?? []).map((c) =>
    stripUndefined({
      id: String(c.id || crypto.randomUUID()),
      name: String(c.name || "Tanpa Nama").trim(),
      type: c.type === "income" ? ("income" as const) : ("expense" as const),
      icon: typeof c.icon === "string" && c.icon ? c.icon : undefined,
      colorClass: typeof c.colorClass === "string" && c.colorClass ? c.colorClass : undefined,
      updatedAt: typeof c.updatedAt === "number" && Number.isFinite(c.updatedAt) ? c.updatedAt : now,
    })
  );

  const { categories, created } = ensureFallbackCategories(rawCategories, now);
  repairs.push(...created);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const walletIds = new Set((input.wallets ?? []).map((w) => String(w.id)));

  const transactions: Transaction[] = [];

  for (const rawTx of input.transactions ?? []) {
    const type: Transaction["type"] =
      rawTx.type === "income" || rawTx.type === "expense" || rawTx.type === "transfer"
        ? rawTx.type
        : "expense";

    const id = String(rawTx.id || crypto.randomUUID());
    const date = typeof rawTx.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawTx.date)
      ? rawTx.date
      : new Date().toISOString().slice(0, 10);
    const amount = typeof rawTx.amount === "number" && Number.isFinite(rawTx.amount) ? rawTx.amount : 0;
    const description =
      typeof rawTx.description === "string" && rawTx.description.trim()
        ? rawTx.description.trim()
        : "Transaksi";
    const notes =
      typeof rawTx.notes === "string" && rawTx.notes.trim() ? rawTx.notes.trim() : undefined;
    const updatedAt =
      typeof rawTx.updatedAt === "number" && Number.isFinite(rawTx.updatedAt)
        ? rawTx.updatedAt
        : now;

    if (type === "transfer") {
      if (rawTx.walletId !== undefined) {
        repairs.push(
          `Transaksi transfer "${description}" (${date}): field usang walletId dibersihkan.`
        );
      }
      const fromWalletId =
        typeof rawTx.fromWalletId === "string" && rawTx.fromWalletId ? rawTx.fromWalletId : undefined;
      const toWalletId =
        typeof rawTx.toWalletId === "string" && rawTx.toWalletId ? rawTx.toWalletId : undefined;

      if (fromWalletId && !walletIds.has(fromWalletId)) {
        repairs.push(
          `Peringatan: Transaksi transfer "${description}" (${date}) merujuk dompet asal yang sudah tidak ada (${fromWalletId}).`
        );
      }
      if (toWalletId && !walletIds.has(toWalletId)) {
        repairs.push(
          `Peringatan: Transaksi transfer "${description}" (${date}) merujuk dompet tujuan yang sudah tidak ada (${toWalletId}).`
        );
      }

      const transferFee =
        typeof rawTx.transferFee === "number" && Number.isFinite(rawTx.transferFee) && rawTx.transferFee >= 0
          ? rawTx.transferFee
          : 0;

      transactions.push(
        stripUndefined({
          id,
          type: "transfer" as const,
          date,
          amount,
          description,
          fromWalletId,
          toWalletId,
          transferFee,
          notes,
          updatedAt,
        })
      );
    } else {
      const legacyCategory: string | undefined =
        typeof rawTx.category === "string" ? rawTx.category : undefined;
      const existingCategoryId: string | undefined =
        typeof rawTx.categoryId === "string" ? rawTx.categoryId : undefined;

      let resolvedCatId: string | undefined;
      if (existingCategoryId && categoryMap.get(existingCategoryId)?.type === type) {
        resolvedCatId = existingCategoryId;
      } else {
        resolvedCatId = resolveCategoryId(legacyCategory ?? existingCategoryId, type, categories);
        if (legacyCategory && resolvedCatId) {
          const resolvedName = categoryMap.get(resolvedCatId)?.name;
          if (resolvedName && resolvedName !== legacyCategory) {
            repairs.push(
              `Transaksi "${description}" (${date}): kategori "${legacyCategory}" dipetakan ke "${resolvedName}".`
            );
          }
        }
      }

      const walletId =
        typeof rawTx.walletId === "string" && rawTx.walletId ? rawTx.walletId : undefined;
      if (walletId && !walletIds.has(walletId)) {
        repairs.push(
          `Peringatan: Transaksi "${description}" (${date}) merujuk dompet yang sudah tidak ada (${walletId}).`
        );
      }

      let sanitizedItems: TransactionItem[] | undefined;
      if (type === "expense" && Array.isArray(rawTx.items) && rawTx.items.length > 0) {
        const cleanItems = rawTx.items
          .filter((it: any) => it && typeof it === "object")
          .map((it: any) => ({
            name: typeof it.name === "string" && it.name.trim() ? it.name.trim() : "Item",
            price: typeof it.price === "number" && Number.isFinite(it.price) && it.price >= 0 ? it.price : 0,
          }));
        if (cleanItems.length > 0) {
          sanitizedItems = cleanItems;
        }
      }

      transactions.push(
        stripUndefined({
          id,
          type,
          date,
          amount,
          description,
          categoryId: resolvedCatId,
          walletId,
          notes,
          items: sanitizedItems,
          updatedAt,
        })
      );
    }
  }

  const deltas = computeAllLedgerDeltas(transactions);

  const wallets: Wallet[] = (input.wallets ?? []).map((w) => {
    const id = String(w.id || crypto.randomUUID());
    const delta = deltas.get(id) ?? 0;
    const hasInitial = typeof w.initialBalance === "number" && Number.isFinite(w.initialBalance);
    const storedBalance = typeof w.balance === "number" && Number.isFinite(w.balance) ? w.balance : 0;
    const initialBalance = hasInitial ? w.initialBalance : storedBalance - delta;
    const reconciledBalance = initialBalance + delta;

    if (hasInitial && reconciledBalance !== storedBalance) {
      repairs.push(
        `Saldo dompet "${w.name}" direkonsiliasi: ${storedBalance} → ${reconciledBalance}.`
      );
    }

    return stripUndefined({
      id,
      name: String(w.name || "Dompet").trim(),
      currency: w.currency === "USD" ? ("USD" as const) : ("IDR" as const),
      colorClass: typeof w.colorClass === "string" && w.colorClass ? w.colorClass : "brutal-lime",
      initialBalance,
      balance: reconciledBalance,
      isArchived: Boolean(w.isArchived),
      isPrimary: Boolean(w.isPrimary) && !Boolean(w.isArchived),
      lastReconciledAt:
        typeof w.lastReconciledAt === "number" && Number.isFinite(w.lastReconciledAt)
          ? w.lastReconciledAt
          : undefined,
      updatedAt: typeof w.updatedAt === "number" && Number.isFinite(w.updatedAt) ? w.updatedAt : now,
    });
  });

  // Enforce invariant: exactly one active wallet is primary when active wallets exist.
  const activeWallets = wallets.filter((w) => !w.isArchived);
  if (activeWallets.length > 0) {
    const explicitPrimary = activeWallets.find((w) => w.isPrimary) ?? activeWallets[0];
    for (const w of wallets) {
      w.isPrimary = !w.isArchived && w.id === explicitPrimary.id;
    }
  } else {
    for (const w of wallets) {
      w.isPrimary = false;
    }
  }

  const budgets: Budget[] = [];
  for (const b of input.budgets ?? []) {
    const rawCatIds: string[] = Array.isArray(b.categoryIds) ? b.categoryIds.map(String) : [];
    const validCatIds = rawCatIds.filter((cId) => categoryMap.has(cId));
    if (validCatIds.length !== rawCatIds.length) {
      repairs.push(`Anggaran "${b.name}": referensi kategori yang hilang dibersihkan.`);
    }
    if (validCatIds.length === 0) {
      repairs.push(`Anggaran "${b.name}" dilewati karena tidak memiliki kategori valid.`);
      continue;
    }

    budgets.push(
      stripUndefined({
        id: String(b.id || crypto.randomUUID()),
        name: String(b.name || "Anggaran").trim(),
        categoryIds: validCatIds,
        amount: typeof b.amount === "number" && Number.isFinite(b.amount) && b.amount > 0 ? b.amount : 1,
        cycle: b.cycle === "weekly" || b.cycle === "yearly" ? b.cycle : "monthly",
        updatedAt: typeof b.updatedAt === "number" && Number.isFinite(b.updatedAt) ? b.updatedAt : now,
      })
    );
  }

  return { wallets, categories, transactions, budgets, repairs };
}
