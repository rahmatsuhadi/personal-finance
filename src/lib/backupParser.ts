import type { Budget, Category, Transaction, UserProfile, Wallet } from "@/db/db";
import { migrateDatasetV7ToV8, stripUndefined } from "@/lib/migrationHelpers";
import { DexieExportFileSchema, isValidCalendarDate } from "@/lib/validation";

export interface ImportReport {
  sourceDbVersion: number;
  walletsCount: number;
  categoriesCount: number;
  transactionsCount: number;
  budgetsCount: number;
  skippedRows: number;
  repairs: string[];
}

export interface ParsedBackupDataset {
  userProfile: UserProfile | null;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  report: ImportReport;
}

/**
 * Strip dexie-export-import `$types` metadata and keys marked `"undef"`.
 */
export function normalizeDexieExportRow(rawRow: Record<string, unknown>): Record<string, unknown> {
  const row: Record<string, unknown> = { ...rawRow };
  const types = row.$types;

  if (types && typeof types === "object" && !Array.isArray(types)) {
    for (const [key, marker] of Object.entries(types as Record<string, unknown>)) {
      if (marker === "undef") {
        delete row[key];
      }
    }
  }

  delete row.$types;
  return stripUndefined(row);
}

/**
 * Parse, validate, sanitize, and migrate a Dexie backup JSON string completely in memory.
 * Throws descriptive errors before any database write occurs.
 */
export function parseAndMigrateBackupText(jsonText: string): ParsedBackupDataset {
  let rawJson: unknown;
  try {
    rawJson = JSON.parse(jsonText);
  } catch {
    throw new Error("File backup bukan JSON yang valid.");
  }

  const envelope = DexieExportFileSchema.safeParse(rawJson);
  if (!envelope.success) {
    throw new Error("Format file backup tidak sesuai dengan struktur Dexie export.");
  }

  const { databaseName, databaseVersion, data: tableEntries } = envelope.data.data;
  if (databaseName !== "BrutalistFinanceDB") {
    throw new Error(`Nama database backup tidak dikenal: "${databaseName}".`);
  }

  const tableMap = new Map<string, Record<string, unknown>[]>();
  for (const entry of tableEntries) {
    tableMap.set(entry.tableName, entry.rows.map(normalizeDexieExportRow));
  }

  const repairs: string[] = [];
  let skippedRows = 0;

  // 1. User profile
  const rawProfiles = tableMap.get("user_profile") ?? [];
  let userProfile: UserProfile | null = null;
  const firstProfile = rawProfiles.find(
    (p) => typeof p.name === "string" && p.name.trim().length > 0
  );
  if (firstProfile) {
    userProfile = {
      id: 1,
      name: String(firstProfile.name).trim(),
    };
  }

  // 2. Wallets pre-filter
  const rawWallets = (tableMap.get("wallets") ?? []).filter((w) => {
    if (typeof w.name !== "string" || !w.name.trim()) {
      skippedRows++;
      repairs.push("Baris dompet rusak (nama kosong) dilewati.");
      return false;
    }
    return true;
  });

  // 3. Categories pre-filter
  const rawCategories = (tableMap.get("categories") ?? []).filter((c) => {
    if (
      typeof c.name !== "string" ||
      !c.name.trim() ||
      (c.type !== "income" && c.type !== "expense")
    ) {
      skippedRows++;
      repairs.push(`Baris kategori rusak ("${String(c.name ?? "?")}") dilewati.`);
      return false;
    }
    return true;
  });

  // 4. Transactions pre-filter
  const rawTransactions = (tableMap.get("transactions") ?? []).filter((t) => {
    const validType = t.type === "income" || t.type === "expense" || t.type === "transfer";
    const validAmount = typeof t.amount === "number" && Number.isFinite(t.amount) && t.amount > 0;
    const validDate = typeof t.date === "string" && isValidCalendarDate(t.date);

    if (!validType || !validAmount || !validDate) {
      skippedRows++;
      repairs.push(
        `Baris transaksi rusak (${String(t.description ?? t.id ?? "unknown")}) dilewati.`
      );
      return false;
    }
    return true;
  });

  // 5. Budgets pre-filter
  const rawBudgets = (tableMap.get("budgets") ?? []).filter((b) => {
    const validName = typeof b.name === "string" && b.name.trim().length > 0;
    const validAmount = typeof b.amount === "number" && Number.isFinite(b.amount) && b.amount > 0;
    if (!validName || !validAmount) {
      skippedRows++;
      repairs.push(`Baris anggaran rusak (${String(b.name ?? b.id ?? "unknown")}) dilewati.`);
      return false;
    }
    return true;
  });

  // 6. Run v7 -> v8 migration & ledger reconciliation
  const migrated = migrateDatasetV7ToV8({
    wallets: rawWallets,
    categories: rawCategories,
    transactions: rawTransactions,
    budgets: rawBudgets,
  });

  repairs.push(...migrated.repairs);

  return {
    userProfile,
    wallets: migrated.wallets,
    categories: migrated.categories,
    transactions: migrated.transactions,
    budgets: migrated.budgets,
    report: {
      sourceDbVersion: databaseVersion,
      walletsCount: migrated.wallets.length,
      categoriesCount: migrated.categories.length,
      transactionsCount: migrated.transactions.length,
      budgetsCount: migrated.budgets.length,
      skippedRows,
      repairs,
    },
  };
}
