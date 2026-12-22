import type { Category, Wallet } from "@/db/db";
import { fuzzyMatch } from "@/lib/ai/intentDispatcher";
import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type {
  AmountFilter,
  DateRangeFilter,
  ExtractedEntities,
  SortOrder,
} from "./types";

const INDONESIAN_MONTHS: Array<{ aliases: string[]; monthIndex: number }> = [
  { aliases: ["januari", "jan"], monthIndex: 0 },
  { aliases: ["februari", "feb", "pebruari"], monthIndex: 1 },
  { aliases: ["maret", "mar"], monthIndex: 2 },
  { aliases: ["april", "apr"], monthIndex: 3 },
  { aliases: ["mei"], monthIndex: 4 },
  { aliases: ["juni", "jun"], monthIndex: 5 },
  { aliases: ["juli", "jul"], monthIndex: 6 },
  { aliases: ["agustus", "agu", "ags"], monthIndex: 7 },
  { aliases: ["september", "sep", "sept"], monthIndex: 8 },
  { aliases: ["oktober", "okt"], monthIndex: 9 },
  { aliases: ["november", "nov", "nop"], monthIndex: 10 },
  { aliases: ["desember", "des"], monthIndex: 11 },
];

const CATEGORY_SYNONYMS: Array<{ keywords: string[]; categoryTargets: string[] }> = [
  {
    keywords: [
      "makan",
      "makanan",
      "minum",
      "minuman",
      "jajan",
      "kopi",
      "ngopi",
      "coffee",
      "boba",
      "snack",
      "sarapan",
      "makan siang",
      "makan malam",
      "lunch",
      "dinner",
      "cafe",
      "kafe",
      "resto",
      "warteg",
      "gofood",
      "grabfood",
      "shopeefood",
    ],
    categoryTargets: ["Makanan & Minuman", "Makanan", "Konsumsi"],
  },
  {
    keywords: [
      "transport",
      "transportasi",
      "bensin",
      "bbm",
      "pertalite",
      "pertamax",
      "ojol",
      "gojek",
      "grab",
      "maxim",
      "parkir",
      "tol",
      "ongkir",
      "kereta",
      "krl",
      "mrt",
      "transjakarta",
      "bus",
      "tiket",
    ],
    categoryTargets: ["Transportasi", "Transport"],
  },
  {
    keywords: [
      "belanja",
      "shopping",
      "shopee",
      "tokped",
      "tokopedia",
      "lazada",
      "baju",
      "pakaian",
      "sepatu",
      "skincare",
      "supermarket",
      "minimarket",
      "alfamart",
      "indomaret",
    ],
    categoryTargets: ["Belanja", "Kebutuhan"],
  },
  {
    keywords: [
      "tagihan",
      "utilitas",
      "listrik",
      "pln",
      "token",
      "air",
      "pdam",
      "wifi",
      "internet",
      "indihome",
      "pulsa",
      "kuota",
      "paket data",
      "kos",
      "kost",
      "kontrakan",
      "sewa",
      "cicilan",
      "bpjs",
    ],
    categoryTargets: ["Tagihan & Utilitas", "Tagihan", "Utilitas"],
  },
  {
    keywords: [
      "hiburan",
      "nonton",
      "bioskop",
      "xxi",
      "cgv",
      "game",
      "topup game",
      "netflix",
      "spotify",
      "youtube",
      "langganan",
      "wisata",
      "liburan",
      "nongkrong",
    ],
    categoryTargets: ["Hiburan", "Entertainment"],
  },
  {
    keywords: [
      "kesehatan",
      "sehat",
      "obat",
      "apotek",
      "dokter",
      "klinik",
      "rumah sakit",
      "rs",
      "vitamin",
      "gym",
    ],
    categoryTargets: ["Kesehatan"],
  },
  {
    keywords: [
      "pendidikan",
      "edukasi",
      "buku",
      "kursus",
      "bootcamp",
      "kuliah",
      "sekolah",
      "spp",
      "seminar",
    ],
    categoryTargets: ["Pendidikan"],
  },
  {
    keywords: ["gaji", "gajian", "salary", "upah"],
    categoryTargets: ["Gaji"],
  },
  {
    keywords: ["bisnis", "usaha", "jualan", "omzet", "freelance", "proyek", "project"],
    categoryTargets: ["Bisnis"],
  },
  {
    keywords: ["investasi", "saham", "reksadana", "crypto", "dividen", "deposito", "emas"],
    categoryTargets: ["Investasi"],
  },
  {
    keywords: ["hadiah", "bonus", "thr", "cashback", "angpao"],
    categoryTargets: ["Hadiah"],
  },
];

const KEYWORD_STOPWORDS = new Set([
  "tolong",
  "dong",
  "deh",
  "nih",
  "sih",
  "ya",
  "yuk",
  "coba",
  "bisa",
  "luna",
  "aku",
  "saya",
  "gue",
  "kamu",
  "list",
  "ngelist",
  "daftar",
  "riwayat",
  "tampilkan",
  "tampilin",
  "lihat",
  "liat",
  "cek",
  "cari",
  "carikan",
  "cariin",
  "kasih",
  "tau",
  "tahu",
  "mana",
  "apa",
  "aja",
  "saja",
  "yang",
  "dan",
  "atau",
  "di",
  "ke",
  "dari",
  "untuk",
  "buat",
  "dengan",
  "pake",
  "pakai",
  "pakai",
  "transaksi",
  "pengeluaran",
  "pemasukan",
  "transfer",
  "uang",
  "duit",
  "belanja",
  "jajan",
  "beli",
  "bayar",
  "rangkum",
  "rangkuman",
  "ringkas",
  "ringkasan",
  "rekap",
  "laporan",
  "summary",
  "boros",
  "terbesar",
  "terbanyak",
  "paling",
  "besar",
  "kecil",
  "terbaru",
  "estimasi",
  "prediksi",
  "proyeksi",
  "perkiraan",
  "hari",
  "ini",
  "kemarin",
  "kmrn",
  "minggu",
  "pekan",
  "bulan",
  "tahun",
  "lalu",
  "terakhir",
  "dompet",
  "wallet",
  "saldo",
  "budget",
  "anggaran",
  "kategori",
  "atas",
  "bawah",
  "diatas",
  "dibawah",
  "lebih",
  "kurang",
  "antara",
  "sampai",
  "hingga",
  "minimal",
  "maksimal",
  "min",
  "max",
  "maks",
  "berapa",
  "rp",
  "idr",
  "ribu",
  "rb",
  "juta",
  "jt",
  "k",
  "semua",
  "total",
  "top",
]);

/**
 * Parse nominal angka bahasa Indonesia seperti "50rb", "1,5jt", "250.000", "20k".
 */
export function parseIndonesianAmount(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/^rp\.?\s*/i, "");

  const suffixMatch = cleaned.match(/^(\d+(?:[.,]\d+)?)\s*(ribu|rb|k|juta|jt)\b/);
  if (suffixMatch) {
    const numStr = suffixMatch[1].replace(",", ".");
    // Tangani kasus ribuan bertitik yang dikombinasikan dengan suffix misal "1.500rb" jarang, asumsi desimal standar "1.5jt"
    const value = parseFloat(numStr);
    if (!Number.isFinite(value)) return null;
    const unit = suffixMatch[2];
    if (unit === "ribu" || unit === "rb" || unit === "k") {
      return Math.round(value * 1_000);
    }
    return Math.round(value * 1_000_000);
  }

  // Angka biasa tanpa suffix: dukung pemisah ribuan titik/koma seperti 50.000 atau 1,500,000
  const plainMatch = cleaned.match(/^(\d{1,3}(?:[.,]\d{3})+|\d+)$/);
  if (plainMatch) {
    const digits = plainMatch[1].replace(/[.,]/g, "");
    const value = parseInt(digits, 10);
    return Number.isFinite(value) ? value : null;
  }

  return null;
}

/**
 * Ekstrak rentang tanggal dari query bahasa Indonesia dengan zona waktu lokal.
 */
export function extractDateRange(
  query: string,
  now: Date = new Date()
): { dateRange: DateRangeFilter; hasExplicitDate: boolean } {
  const q = query.toLowerCase();

  // 1. "N hari terakhir / lalu"
  const lastNDaysMatch = q.match(/\b(\d+)\s*hari\s*(?:terakhir|lalu|belakangan)\b/);
  if (lastNDaysMatch) {
    const n = Math.min(365, Math.max(1, parseInt(lastNDaysMatch[1], 10)));
    const start = subDays(now, n - 1);
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(now, "yyyy-MM-dd"),
        label: `${n} Hari Terakhir`,
        preset: "last_n_days",
      },
    };
  }

  // 2. "hari ini"
  if (/\bhari ini\b/.test(q)) {
    const d = format(now, "yyyy-MM-dd");
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: d,
        endDate: d,
        label: `Hari Ini (${format(now, "d MMM yyyy", { locale: idLocale })})`,
        preset: "today",
      },
    };
  }

  // 3. "kemarin" / "kmrn" (hindari bentrok "minggu kemarin" & "bulan kemarin")
  if (/\b(?:kemarin|kmrn)\b/.test(q) && !/\b(?:minggu|pekan|bulan)\s+(?:kemarin|kmrn)\b/.test(q)) {
    const yesterday = subDays(now, 1);
    const d = format(yesterday, "yyyy-MM-dd");
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: d,
        endDate: d,
        label: `Kemarin (${format(yesterday, "d MMM yyyy", { locale: idLocale })})`,
        preset: "yesterday",
      },
    };
  }

  // 4. "minggu lalu" / "pekan lalu" / "minggu kemarin"
  if (/\b(?:minggu|pekan)\s+(?:lalu|kemarin|kmrn|sebelumnya)\b/.test(q)) {
    const lastWeekDate = subWeeks(now, 1);
    const start = startOfWeek(lastWeekDate, { weekStartsOn: 1 });
    const end = endOfWeek(lastWeekDate, { weekStartsOn: 1 });
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
        label: `Minggu Lalu (${format(start, "d MMM", { locale: idLocale })}–${format(end, "d MMM yyyy", { locale: idLocale })})`,
        preset: "last_week",
      },
    };
  }

  // 5. "minggu ini" / "pekan ini"
  if (/\b(?:minggu|pekan)\s+ini\b/.test(q)) {
    const start = startOfWeek(now, { weekStartsOn: 1 });
    const end = endOfWeek(now, { weekStartsOn: 1 });
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
        label: `Minggu Ini (${format(start, "d MMM", { locale: idLocale })}–${format(end, "d MMM yyyy", { locale: idLocale })})`,
        preset: "this_week",
      },
    };
  }

  // 6. "bulan lalu" / "bulan kemarin" / "bln lalu"
  if (/\b(?:bulan|bln)\s+(?:lalu|kemarin|kmrn|sebelumnya)\b/.test(q)) {
    const prevMonth = subMonths(now, 1);
    const start = startOfMonth(prevMonth);
    const end = endOfMonth(prevMonth);
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
        label: format(prevMonth, "MMMM yyyy", { locale: idLocale }),
        preset: "last_month",
      },
    };
  }

  // 7. "bulan ini" / "bln ini"
  if (/\b(?:bulan|bln)\s+ini\b/.test(q)) {
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
        label: `Bulan Ini (${format(now, "MMMM yyyy", { locale: idLocale })})`,
        preset: "this_month",
      },
    };
  }

  // 8. "tahun ini"
  if (/\btahun\s+ini\b/.test(q)) {
    const start = startOfYear(now);
    const end = endOfYear(now);
    return {
      hasExplicitDate: true,
      dateRange: {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
        label: `Tahun ${format(now, "yyyy")}`,
        preset: "this_year",
      },
    };
  }

  // 9. Nama bulan spesifik (opsional tahun 4 digit, misal "november", "okt 2026")
  for (const m of INDONESIAN_MONTHS) {
    const aliasPattern = m.aliases.join("|");
    const regex = new RegExp(`\\b(${aliasPattern})(?:\\s+(20\\d{2}))?\\b`, "i");
    const match = q.match(regex);
    if (match) {
      const year = match[2] ? parseInt(match[2], 10) : now.getFullYear();
      const targetDate = new Date(year, m.monthIndex, 1);
      const start = startOfMonth(targetDate);
      const end = endOfMonth(targetDate);
      return {
        hasExplicitDate: true,
        dateRange: {
          startDate: format(start, "yyyy-MM-dd"),
          endDate: format(end, "yyyy-MM-dd"),
          label: format(targetDate, "MMMM yyyy", { locale: idLocale }),
          preset: "specific_month",
        },
      };
    }
  }

  // Default: bulan ini
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  return {
    hasExplicitDate: false,
    dateRange: {
      startDate: format(start, "yyyy-MM-dd"),
      endDate: format(end, "yyyy-MM-dd"),
      label: `Bulan Ini (${format(now, "MMMM yyyy", { locale: idLocale })})`,
      preset: "this_month",
    },
  };
}

const AMOUNT_TOKEN = `(?:rp\\.?\\s*)?(?:\\d+(?:[.,]\\d+)?\\s*(?:ribu|rb|k|juta|jt)|\\d{1,3}(?:[.,]\\d{3})+|\\d{4,})`;

/**
 * Ekstrak filter nominal: antara X-Y, di atas X, atau di bawah X.
 */
export function extractAmountFilter(query: string): AmountFilter | undefined {
  const q = query.toLowerCase();

  // "antara X sampai/hingga/sd/- Y"
  const betweenRegex = new RegExp(
    `\\bantara\\s+(${AMOUNT_TOKEN})\\s*(?:-|sampai|hingga|sd|s\\/d|ke)\\s*(${AMOUNT_TOKEN})`,
    "i"
  );
  const betweenMatch = q.match(betweenRegex);
  if (betweenMatch) {
    const a = parseIndonesianAmount(betweenMatch[1]);
    const b = parseIndonesianAmount(betweenMatch[2]);
    if (a !== null && b !== null) {
      return { min: Math.min(a, b), max: Math.max(a, b) };
    }
  }

  const filter: AmountFilter = {};

  // Minimum: di atas / lebih dari / minimal / > / >=
  const minRegex = new RegExp(
    `(?:\\b(?:di\\s*atas|diatas|lebih\\s+dari|minimal|min)|>=|>)\\s*(${AMOUNT_TOKEN})`,
    "i"
  );
  const minMatch = q.match(minRegex);
  if (minMatch) {
    const val = parseIndonesianAmount(minMatch[1]);
    if (val !== null) filter.min = val;
  }

  // Maksimum: di bawah / kurang dari / maksimal / < / <=
  const maxRegex = new RegExp(
    `(?:\\b(?:di\\s*bawah|dibawah|kurang\\s+dari|maksimal|maks|max)|<=|<)\\s*(${AMOUNT_TOKEN})`,
    "i"
  );
  const maxMatch = q.match(maxRegex);
  if (maxMatch) {
    const val = parseIndonesianAmount(maxMatch[1]);
    if (val !== null) filter.max = val;
  }

  return filter.min !== undefined || filter.max !== undefined ? filter : undefined;
}

/**
 * Ekstrak nominal target tabungan/estimasi (misal: "nabung 5jt", "target 10 juta").
 */
export function extractTargetAmount(
  query: string,
  hasAmountFilter: boolean
): number | undefined {
  if (hasAmountFilter) return undefined;
  const q = query.toLowerCase();

  // Hindari menafsirkan "N hari" atau tahun 2020-2035 sebagai nominal uang
  const targetCue =
    /\b(?:nabung|tabung|target|kumpulin|kumpul|beli|cicil|modal|butuh|dana|estimasi|cukup)\b/.test(
      q
    );
  if (!targetCue) return undefined;

  const amountMatches = q.match(new RegExp(AMOUNT_TOKEN, "gi"));
  if (!amountMatches) return undefined;

  for (const raw of amountMatches) {
    // Abaikan angka 4 digit yang menyerupai tahun (2020..2035) tanpa suffix
    if (/^20[2-3]\d$/.test(raw.trim())) continue;
    const val = parseIndonesianAmount(raw);
    if (val !== null && val >= 1000) {
      return val;
    }
  }

  return undefined;
}

/**
 * Cocokkan kategori dari query berdasarkan nama langsung, sinonim, atau fuzzyMatch.
 */
export function matchCategory(
  query: string,
  categories: Category[]
): Category | undefined {
  if (categories.length === 0) return undefined;
  const q = query.toLowerCase();

  // 1. Cek kecocokan langsung nama kategori (urut nama terpanjang dulu)
  const sortedCats = [...categories].sort((a, b) => b.name.length - a.name.length);
  for (const cat of sortedCats) {
    const catLower = cat.name.toLowerCase();
    if (q.includes(catLower)) {
      return cat;
    }
  }

  // 2. Cek sinonim kategori bahasa Indonesia
  for (const group of CATEGORY_SYNONYMS) {
    const matchedKeyword = group.keywords.some((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "i").test(q);
    });
    if (matchedKeyword) {
      for (const target of group.categoryTargets) {
        const found = categories.find(
          (c) => c.name.toLowerCase() === target.toLowerCase()
        );
        if (found) return found;
      }
      // Fallback parsial terhadap nama kategori user yang mirip target
      for (const target of group.categoryTargets) {
        const found = categories.find((c) =>
          c.name.toLowerCase().includes(target.toLowerCase())
        );
        if (found) return found;
      }
    }
  }

  // 3. Fuzzy match per kata dengan nama kategori yang ada
  const catNames = categories.map((c) => c.name);
  const words = q
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !KEYWORD_STOPWORDS.has(w));

  for (const word of words) {
    const matchedName = fuzzyMatch(word, catNames);
    if (matchedName) {
      const found = categories.find((c) => c.name === matchedName);
      if (found) return found;
    }
  }

  return undefined;
}

/**
 * Cocokkan dompet aktif dari query (longest-first + fuzzyMatch).
 */
export function matchWallet(query: string, wallets: Wallet[]): Wallet | undefined {
  const activeWallets = wallets.filter((w) => !w.isArchived);
  if (activeWallets.length === 0) return undefined;

  const q = query.toLowerCase();
  const sorted = [...activeWallets].sort((a, b) => b.name.length - a.name.length);

  for (const w of sorted) {
    const escaped = w.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`, "i").test(q)) {
      return w;
    }
  }

  const walletNames = activeWallets.map((w) => w.name);
  const words = q
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !KEYWORD_STOPWORDS.has(w));

  for (const word of words) {
    const matchedName = fuzzyMatch(word, walletNames);
    if (matchedName) {
      const found = activeWallets.find((w) => w.name === matchedName);
      if (found) return found;
    }
  }

  return undefined;
}

function extractTxType(
  query: string,
  matchedCategory?: Category
): "income" | "expense" | "transfer" | undefined {
  const q = query.toLowerCase();
  if (/\btransfer\b/.test(q)) return "transfer";
  if (/\b(?:pemasukan|pendapatan|gaji|income|uang masuk)\b/.test(q)) return "income";
  if (/\b(?:pengeluaran|belanja|jajan|expense|keluar|boros)\b/.test(q)) return "expense";
  if (matchedCategory) return matchedCategory.type;
  return undefined;
}

function extractSortAndLimit(query: string): { sortBy: SortOrder; limit: number } {
  const q = query.toLowerCase();
  let sortBy: SortOrder = "date_desc";
  if (/\b(?:terbesar|paling besar|termahal|paling mahal|terbanyak|top)\b/.test(q)) {
    sortBy = "amount_desc";
  } else if (/\b(?:terkecil|paling kecil|termurah|paling murah)\b/.test(q)) {
    sortBy = "amount_asc";
  }

  let limit = 10;
  const topMatch = q.match(/\b(?:top|limit|tampilkan|lihat)\s*(\d+)\b/);
  if (topMatch) {
    limit = Math.min(20, Math.max(1, parseInt(topMatch[1], 10)));
  }

  return { sortBy, limit };
}

function extractSearchKeyword(
  query: string,
  matchedCategory?: Category,
  matchedWallet?: Wallet
): string | undefined {
  let cleaned = query.toLowerCase();

  // Hapus fragmen angka + nominal
  cleaned = cleaned.replace(new RegExp(AMOUNT_TOKEN, "gi"), " ");
  // Hapus nama dompet & kategori jika terdeteksi
  if (matchedWallet) {
    const escaped = matchedWallet.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    cleaned = cleaned.replace(new RegExp(`\\b${escaped}\\b`, "gi"), " ");
  }
  if (matchedCategory) {
    for (const part of matchedCategory.name.toLowerCase().split(/\s+/)) {
      if (part.length > 2) {
        const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        cleaned = cleaned.replace(new RegExp(`\\b${escaped}\\b`, "gi"), " ");
      }
    }
  }
  // Hapus nama bulan
  for (const m of INDONESIAN_MONTHS) {
    for (const alias of m.aliases) {
      cleaned = cleaned.replace(new RegExp(`\\b${alias}\\b`, "gi"), " ");
    }
  }

  const tokens = cleaned
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !KEYWORD_STOPWORDS.has(t) && !/^\d+$/.test(t));

  // Jika kategori sudah terdeteksi dan sisa kata cuma sinonim kategori itu sendiri, tidak perlu filter teks ekstra
  if (matchedCategory && tokens.length === 1) {
    const isJustSynonym = CATEGORY_SYNONYMS.some((g) =>
      g.keywords.includes(tokens[0]) &&
      g.categoryTargets.some((t) => t.toLowerCase() === matchedCategory.name.toLowerCase())
    );
    // Khusus item spesifik seperti "kopi", "boba", "bensin", "ojol", pertahankan sebagai keyword tambahan jika user menuliskan "list jajan kopi"
    const genericCategoryWords = new Set([
      "makan",
      "makanan",
      "minum",
      "minuman",
      "jajan",
      "transport",
      "transportasi",
      "belanja",
      "tagihan",
      "utilitas",
      "hiburan",
      "kesehatan",
      "pendidikan",
      "gaji",
      "bisnis",
      "investasi",
      "hadiah",
    ]);
    if (isJustSynonym && genericCategoryWords.has(tokens[0])) {
      return undefined;
    }
  }

  if (tokens.length === 0 || tokens.length > 3) return undefined;
  return tokens.join(" ");
}

/**
 * Ekstrak seluruh entitas terstruktur dari query user.
 */
export function extractEntities(
  query: string,
  categories: Category[],
  wallets: Wallet[],
  now: Date = new Date()
): ExtractedEntities {
  const { dateRange, hasExplicitDate } = extractDateRange(query, now);
  const amountFilter = extractAmountFilter(query);
  const targetAmount = extractTargetAmount(query, Boolean(amountFilter));
  const matchedCategory = matchCategory(query, categories);
  const matchedWallet = matchWallet(query, wallets);
  const txType = extractTxType(query, matchedCategory);
  const { sortBy, limit } = extractSortAndLimit(query);
  const searchKeyword = extractSearchKeyword(query, matchedCategory, matchedWallet);

  return {
    dateRange,
    hasExplicitDate,
    amountFilter,
    targetAmount,
    categoryId: matchedCategory?.id,
    categoryName: matchedCategory?.name,
    walletId: matchedWallet?.id,
    walletName: matchedWallet?.name,
    txType,
    sortBy,
    limit,
    searchKeyword,
  };
}
