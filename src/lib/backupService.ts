import { exportDB } from "dexie-export-import";
import { db } from "@/db/db";
import { parseAndMigrateBackupText, type ImportReport } from "@/lib/backupParser";

export type { ImportReport } from "@/lib/backupParser";
export { parseAndMigrateBackupText } from "@/lib/backupParser";

/**
 * Export the entire Dexie database to a JSON Blob.
 */
export async function exportBackupBlob(): Promise<Blob> {
  return exportDB(db, { prettyJson: true });
}

/**
 * Safely validate, migrate, and atomically restore a backup JSON file into IndexedDB.
 * Never deletes existing data if parsing or validation fails.
 */
export async function importBackupFile(file: File): Promise<ImportReport> {
  const text = await file.text();
  const parsed = parseAndMigrateBackupText(text);

  await db.transaction(
    "rw",
    [db.user_profile, db.wallets, db.categories, db.transactions, db.budgets],
    async () => {
      await Promise.all([
        db.user_profile.clear(),
        db.wallets.clear(),
        db.categories.clear(),
        db.transactions.clear(),
        db.budgets.clear(),
      ]);

      if (parsed.userProfile) {
        await db.user_profile.add(parsed.userProfile);
      }
      if (parsed.categories.length > 0) {
        await db.categories.bulkAdd(parsed.categories);
      }
      if (parsed.wallets.length > 0) {
        await db.wallets.bulkAdd(parsed.wallets);
      }
      if (parsed.transactions.length > 0) {
        await db.transactions.bulkAdd(parsed.transactions);
      }
      if (parsed.budgets.length > 0) {
        await db.budgets.bulkAdd(parsed.budgets);
      }
    }
  );

  return parsed.report;
}
