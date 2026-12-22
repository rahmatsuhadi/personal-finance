import { z } from "zod";
import type { Budget, Category, Transaction, Wallet } from "@/db/db";
import { stripUndefined } from "@/lib/migrationHelpers";

export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(dateStr: string): boolean {
  if (!ISO_DATE_REGEX.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() + 1 === m && dt.getDate() === d;
}

const IsoDateSchema = z
  .string()
  .regex(ISO_DATE_REGEX, "Format tanggal harus YYYY-MM-DD.")
  .refine(isValidCalendarDate, "Tanggal kalender tidak valid.");

export const TransactionItemSchema = z.object({
  name: z.string().trim().min(1, "Nama item wajib diisi."),
  price: z
    .number()
    .finite("Harga item harus berupa angka valid.")
    .nonnegative("Harga item tidak boleh negatif."),
});

const IncomeTransactionSchema = z.object({
  type: z.literal("income"),
  date: IsoDateSchema,
  amount: z
    .number()
    .finite("Nominal harus berupa angka valid.")
    .positive("Nominal harus lebih dari 0."),
  description: z.string().trim().min(1, "Deskripsi wajib diisi."),
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih."),
  walletId: z.string().trim().min(1, "Dompet wajib dipilih."),
  notes: z.string().trim().optional(),
});

const ExpenseTransactionSchema = z.object({
  type: z.literal("expense"),
  date: IsoDateSchema,
  amount: z
    .number()
    .finite("Nominal harus berupa angka valid.")
    .positive("Nominal harus lebih dari 0."),
  description: z.string().trim().min(1, "Deskripsi wajib diisi."),
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih."),
  walletId: z.string().trim().min(1, "Dompet wajib dipilih."),
  notes: z.string().trim().optional(),
  items: z.array(TransactionItemSchema).optional(),
});

const TransferTransactionSchema = z
  .object({
    type: z.literal("transfer"),
    date: IsoDateSchema,
    amount: z
      .number()
      .finite("Nominal harus berupa angka valid.")
      .positive("Nominal harus lebih dari 0."),
    description: z.string().trim().min(1, "Deskripsi wajib diisi."),
    fromWalletId: z.string().trim().min(1, "Dompet asal wajib dipilih."),
    toWalletId: z.string().trim().min(1, "Dompet tujuan wajib dipilih."),
    transferFee: z
      .number()
      .finite("Biaya transfer harus berupa angka valid.")
      .nonnegative("Biaya transfer tidak boleh negatif.")
      .optional(),
    notes: z.string().trim().optional(),
  })
  .refine((data) => data.fromWalletId !== data.toWalletId, {
    message: "Dompet asal dan tujuan tidak boleh sama.",
    path: ["toWalletId"],
  });

export const TransactionInputSchema = z.discriminatedUnion("type", [
  IncomeTransactionSchema,
  ExpenseTransactionSchema,
  TransferTransactionSchema,
]);

function formatZodError(err: z.ZodError): string {
  const first = err.issues[0];
  return first?.message || "Payload data tidak valid.";
}

/**
 * Strictly validate and sanitize a transaction payload before writing to IndexedDB.
 * Strips irrelevant fields per transaction type and omits empty/undefined properties.
 */
export function sanitizeTransactionInput(
  input: unknown
): Omit<Transaction, "id" | "updatedAt"> {
  const parsed = TransactionInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }

  const data = parsed.data;
  const cleanNotes = data.notes && data.notes.length > 0 ? data.notes : undefined;

  if (data.type === "transfer") {
    return stripUndefined({
      type: "transfer",
      date: data.date,
      amount: data.amount,
      description: data.description,
      fromWalletId: data.fromWalletId,
      toWalletId: data.toWalletId,
      transferFee: data.transferFee ?? 0,
      notes: cleanNotes,
    });
  }

  if (data.type === "income") {
    return stripUndefined({
      type: "income",
      date: data.date,
      amount: data.amount,
      description: data.description,
      categoryId: data.categoryId,
      walletId: data.walletId,
      notes: cleanNotes,
    });
  }

  const cleanItems = data.items && data.items.length > 0 ? data.items : undefined;
  return stripUndefined({
    type: "expense",
    date: data.date,
    amount: data.amount,
    description: data.description,
    categoryId: data.categoryId,
    walletId: data.walletId,
    notes: cleanNotes,
    items: cleanItems,
  });
}

// ─── Wallet Validation ────────────────────────────────────────────────────────

export const WalletCreateSchema = z.object({
  name: z.string().trim().min(1, "Nama dompet wajib diisi."),
  currency: z.enum(["IDR", "USD"]).default("IDR"),
  colorClass: z.string().trim().min(1).default("brutal-lime"),
  initialBalance: z.number().finite("Saldo awal harus berupa angka valid.").default(0),
  isPrimary: z.boolean().optional().default(false),
});

export const WalletUpdateSchema = z.object({
  name: z.string().trim().min(1, "Nama dompet wajib diisi.").optional(),
  currency: z.enum(["IDR", "USD"]).optional(),
  colorClass: z.string().trim().min(1).optional(),
  targetBalance: z.number().finite("Saldo harus berupa angka valid.").optional(),
  isArchived: z.boolean().optional(),
  isPrimary: z.boolean().optional(),
});

export type WalletCreateInput = z.input<typeof WalletCreateSchema>;
export type WalletUpdateInput = z.infer<typeof WalletUpdateSchema>;

export function sanitizeWalletCreateInput(
  input: unknown
): Omit<Wallet, "id" | "updatedAt"> {
  const parsed = WalletCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  const d = parsed.data;
  return stripUndefined({
    name: d.name,
    currency: d.currency,
    colorClass: d.colorClass,
    initialBalance: d.initialBalance,
    balance: d.initialBalance,
    isArchived: false,
    isPrimary: d.isPrimary,
  });
}

export function sanitizeWalletUpdateInput(input: unknown): WalletUpdateInput {
  const parsed = WalletUpdateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  return stripUndefined(parsed.data);
}

// ─── Category Validation ──────────────────────────────────────────────────────

export const CategoryCreateSchema = z.object({
  name: z.string().trim().min(1, "Nama kategori wajib diisi."),
  type: z.enum(["income", "expense"]),
  icon: z.string().trim().min(1).optional(),
  colorClass: z.string().trim().min(1).optional(),
});

export const CategoryUpdateSchema = CategoryCreateSchema.partial();

export function sanitizeCategoryCreateInput(
  input: unknown
): Omit<Category, "id" | "updatedAt"> {
  const parsed = CategoryCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  return stripUndefined(parsed.data);
}

export function sanitizeCategoryUpdateInput(
  input: unknown
): Partial<Omit<Category, "id" | "updatedAt">> {
  const parsed = CategoryUpdateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  return stripUndefined(parsed.data);
}

// ─── Budget Validation ────────────────────────────────────────────────────────

export const BudgetCreateSchema = z.object({
  name: z.string().trim().min(1, "Nama anggaran wajib diisi."),
  categoryIds: z
    .array(z.string().trim().min(1))
    .min(1, "Minimal pilih 1 kategori.")
    .transform((arr) => Array.from(new Set(arr))),
  amount: z
    .number()
    .finite("Nominal target harus berupa angka valid.")
    .positive("Nominal target harus lebih dari 0."),
  cycle: z.enum(["weekly", "monthly", "yearly"]),
});

export const BudgetUpdateSchema = BudgetCreateSchema.partial();

export function sanitizeBudgetCreateInput(
  input: unknown
): Omit<Budget, "id" | "updatedAt"> {
  const parsed = BudgetCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  return stripUndefined(parsed.data);
}

export function sanitizeBudgetUpdateInput(
  input: unknown
): Partial<Omit<Budget, "id" | "updatedAt">> {
  const parsed = BudgetUpdateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  return stripUndefined(parsed.data);
}

// ─── Backup JSON Envelope Validation ──────────────────────────────────────────

export const DexieExportFileSchema = z.object({
  formatName: z.literal("dexie"),
  formatVersion: z.number().int().min(1),
  data: z.object({
    databaseName: z.string().min(1),
    databaseVersion: z.number().int().min(1),
    tables: z
      .array(
        z.object({
          name: z.string(),
          schema: z.string().optional(),
          rowCount: z.number().optional(),
        })
      )
      .optional(),
    data: z.array(
      z.object({
        tableName: z.string().min(1),
        rows: z.array(z.record(z.string(), z.unknown())),
      })
    ),
  }),
});
