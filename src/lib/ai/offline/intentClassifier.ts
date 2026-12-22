import type { Category, Wallet } from "@/db/db";
import { extractEntities } from "./entityExtractor";
import type { ClassificationResult, OfflineIntent } from "./types";

const ANALYTICAL_QUERY_PATTERNS: RegExp[] = [
  /\?/,
  /\b(?:berapa|brp|mana|apa|gimana|bagaimana|kenapa|knp|kapan|siapa)\b/i,
  /\b(?:boros|pemborosan|membengkak|bocor|overbudget|over\s*budget)\b/i,
  /\b(?:rangkum|rangkuman|ringkas|ringkasan|rekap|rekapitulasi|summary|laporan|evaluasi)\b/i,
  /\b(?:list|ngelist|daftar|riwayat|tampilkan|tampilin|lihat|liat|cek|cari|carikan|cariin|urutkan)\b/i,
  /\b(?:estimasi|prediksi|proyeksi|perkiraan|rata-rata|rata2|pace|runway|cukup\s+sampai|tahan\s+berapa|butuh\s+berapa)\b/i,
  /\b(?:budget|anggaran|saldo|dompet|kategori|terbesar|terbanyak|termahal|terkecil|teratas)\b/i,
  /\b(?:di\s*atas|diatas|di\s*bawah|dibawah|lebih\s+dari|kurang\s+dari|minimal|maksimal|antara)\b/i,
  /[<>]=?/,
];

/**
 * Bedakan pertanyaan/analisis data dari perintah catat transaksi ("beli kopi 25rb").
 */
export function isAnalyticalOrQueryIntent(query: string): boolean {
  const q = query.trim();
  if (!q) return false;
  return ANALYTICAL_QUERY_PATTERNS.some((pattern) => pattern.test(q));
}

interface ScoreRule {
  pattern: RegExp;
  weight: number;
}

const INTENT_RULES: Record<Exclude<OfflineIntent, "UNKNOWN">, ScoreRule[]> = {
  WASTE_ANALYSIS: [
    { pattern: /\b(?:boros|pemborosan|keborosan|hedon|royal)\b/i, weight: 5 },
    { pattern: /\b(?:bocor|bocor\s*halus|latte\s*factor|membengkak|bengkak)\b/i, weight: 5 },
    { pattern: /\b(?:paling\s+(?:banyak|besar|sering|tinggi)\s+(?:keluar|habis|kepake|dipakai|pengeluaran))\b/i, weight: 4 },
    { pattern: /\b(?:terbesar|terbanyak|termahal)\b/i, weight: 3 },
    { pattern: /\b(?:habis|kepake|dipakai)\s+(?:buat|untuk)\s+apa\b/i, weight: 4 },
    { pattern: /\b(?:banding|dibanding|naik|turun|lonjak)\b/i, weight: 2 },
  ],
  ESTIMATE: [
    { pattern: /\b(?:estimasi|prediksi|proyeksi|perkiraan|kira-kira|kira2)\b/i, weight: 5 },
    { pattern: /\b(?:akhir\s+bulan|sampai\s+akhir\s+bulan|sisa\s+bulan)\b/i, weight: 3 },
    { pattern: /\b(?:runway|tahan\s+berapa|cukup\s+(?:berapa|sampai)|bertahan|habis\s+kapan)\b/i, weight: 5 },
    { pattern: /\b(?:butuh\s+berapa|berapa\s+lama|kapan\s+terkumpul|tercapai)\b/i, weight: 5 },
    { pattern: /\b(?:rata-rata|rata2|harian|per\s*hari|per\s*bulan)\b/i, weight: 2 },
    { pattern: /\b(?:aman\s+gak|aman\s+nggak|boleh\s+keluar|jatah\s+harian)\b/i, weight: 3 },
    { pattern: /\b(?:nabung|target|kumpulin)\b/i, weight: 2 },
  ],
  LIST_TX: [
    { pattern: /\b(?:list|ngelist|daftar|riwayat|histori|history|catatan)\b/i, weight: 5 },
    { pattern: /\b(?:tampilkan|tampilin|lihat|liat|cari|carikan|cariin|filter)\b/i, weight: 4 },
    { pattern: /\b(?:apa\s+aja|apa\s+saja|transaksi\s+apa|aja\s+yang)\b/i, weight: 4 },
    { pattern: /\b(?:di\s*atas|diatas|di\s*bawah|dibawah|lebih\s+dari|kurang\s+dari|antara)\b/i, weight: 3 },
    { pattern: /[<>]=?/, weight: 3 },
    { pattern: /\b(?:top\s*\d+|terbaru|terakhir)\b/i, weight: 3 },
  ],
  SUMMARY: [
    { pattern: /\b(?:rangkum|rangkuman|ringkas|ringkasan|rekap|rekapitulasi|summary|laporan|ikhtisar)\b/i, weight: 5 },
    { pattern: /\b(?:kondisi|keuangan|cashflow|arus\s+kas|neraca|posisi)\b/i, weight: 3 },
    { pattern: /\b(?:total\s+(?:pengeluaran|pemasukan|transaksi)|pengeluaran\s+(?:bulan|minggu|hari|tahun))\b/i, weight: 3 },
    { pattern: /\b(?:pemasukan\s+(?:bulan|minggu|hari|tahun)|berapa\s+(?:pengeluaran|pemasukan|transaksi))\b/i, weight: 3 },
    { pattern: /\b(?:hari\s+ini|minggu\s+ini|minggu\s+lalu|bulan\s+ini|bulan\s+lalu)\b/i, weight: 1 },
  ],
  BUDGET_STATUS: [
    { pattern: /\b(?:budget|anggaran|jatah|plafon|limit)\b/i, weight: 5 },
    { pattern: /\b(?:sisa\s+(?:budget|anggaran)|overbudget|over\s*budget|jebol)\b/i, weight: 5 },
  ],
  WALLET_BALANCE: [
    { pattern: /\b(?:saldo|dompet|wallet|rekening|kas|tabungan\s+sekarang|uang\s+sekarang|duit\s+sekarang)\b/i, weight: 4 },
    { pattern: /\b(?:total\s+uang|total\s+duit|sisa\s+uang|sisa\s+duit|punya\s+uang\s+berapa)\b/i, weight: 4 },
  ],
  TIPS: [
    { pattern: /\b(?:tips|saran|strategi|cara\s+hemat|cara\s+nabung|biar\s+hemat|menghemat)\b/i, weight: 5 },
  ],
  GREETING: [
    { pattern: /^(?:halo+|hai+|hi+|hello+|hey+|pagi|siang|sore|malam|assalamualaikum|p)(?:\s+luna)?[!.,\s]*$/i, weight: 5 },
  ],
  HELP: [
    { pattern: /\b(?:bantuan|help|bisa\s+apa|fitur|cara\s+pakai|perintah|command)\b/i, weight: 5 },
  ],
};

/**
 * Klasifikasikan query ke OfflineIntent memakai bobot skor dan entitas terdeteksi.
 */
export function classifyIntent(
  query: string,
  categories: Category[],
  wallets: Wallet[],
  now: Date = new Date()
): ClassificationResult {
  const entities = extractEntities(query, categories, wallets, now);
  const scores: Record<Exclude<OfflineIntent, "UNKNOWN">, number> = {
    WASTE_ANALYSIS: 0,
    SUMMARY: 0,
    LIST_TX: 0,
    ESTIMATE: 0,
    BUDGET_STATUS: 0,
    WALLET_BALANCE: 0,
    TIPS: 0,
    GREETING: 0,
    HELP: 0,
  };

  (Object.keys(INTENT_RULES) as Array<Exclude<OfflineIntent, "UNKNOWN">>).forEach((intent) => {
    for (const rule of INTENT_RULES[intent]) {
      if (rule.pattern.test(query)) {
        scores[intent] += rule.weight;
      }
    }
  });

  // Boost kontekstual dari entitas yang terdeteksi
  if (entities.amountFilter) {
    scores.LIST_TX += 3;
  }
  if (entities.searchKeyword) {
    scores.LIST_TX += 2;
  }
  if (entities.targetAmount && scores.ESTIMATE > 0) {
    scores.ESTIMATE += 2;
  }
  if (entities.categoryId && scores.LIST_TX > 0) {
    scores.LIST_TX += 1;
  }

  // Penalti jika query jelas opini/konsultasi bebas di luar analisis data lokal
  const isOpenEndedAdvice =
    /\b(?:mending|lebih\s+baik|bagusan|pilih\s+mana|saham|reksadana|crypto|kripto|emas|investasi\s+apa|menurut\s+kamu|pendapat)\b/i.test(
      query
    ) &&
    scores.ESTIMATE === 0 &&
    scores.WASTE_ANALYSIS === 0 &&
    scores.LIST_TX === 0 &&
    scores.BUDGET_STATUS === 0 &&
    scores.WALLET_BALANCE === 0;

  if (isOpenEndedAdvice) {
    return { intent: "UNKNOWN", confidence: 0, entities };
  }

  // Urutan tie-break: intent spesifik lebih diprioritaskan daripada SUMMARY generik
  const priorityOrder: Array<Exclude<OfflineIntent, "UNKNOWN">> = [
    "GREETING",
    "HELP",
    "WASTE_ANALYSIS",
    "ESTIMATE",
    "BUDGET_STATUS",
    "WALLET_BALANCE",
    "LIST_TX",
    "TIPS",
    "SUMMARY",
  ];

  let bestIntent: OfflineIntent = "UNKNOWN";
  let bestScore = 0;

  for (const intent of priorityOrder) {
    const score = scores[intent];
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  if (bestScore < 2) {
    return { intent: "UNKNOWN", confidence: bestScore, entities };
  }

  return {
    intent: bestIntent,
    confidence: bestScore,
    entities,
  };
}
