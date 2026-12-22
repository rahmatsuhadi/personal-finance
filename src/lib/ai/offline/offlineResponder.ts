import { db } from "@/db/db";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  analyzeEstimates,
  analyzeSummary,
  analyzeWaste,
  formatCurrency,
  formatCurrencyTotals,
  getBudgetStatuses,
  getWalletBalances,
  listTransactions,
} from "./analyticsEngine";
import { classifyIntent } from "./intentClassifier";
import type { ExtractedEntities, OfflineQueryResult } from "./types";

function buildScopeHeader(scopeName: string, entities: ExtractedEntities): string {
  const parts = [scopeName, entities.dateRange.label];
  if (entities.categoryName) parts.push(`Kategori: ${entities.categoryName}`);
  if (entities.walletName) parts.push(`Dompet: ${entities.walletName}`);
  if (entities.amountFilter?.min !== undefined && entities.amountFilter?.max !== undefined) {
    parts.push(
      `Nominal ${formatCurrency(entities.amountFilter.min)}–${formatCurrency(entities.amountFilter.max)}`
    );
  } else if (entities.amountFilter?.min !== undefined) {
    parts.push(`>= ${formatCurrency(entities.amountFilter.min)}`);
  } else if (entities.amountFilter?.max !== undefined) {
    parts.push(`<= ${formatCurrency(entities.amountFilter.max)}`);
  }
  if (entities.searchKeyword) parts.push(`Kata kunci: "${entities.searchKeyword}"`);
  return `🔍 **Data:** ${parts.join(" • ")}`;
}

function formatWasteResponse(
  res: Awaited<ReturnType<typeof analyzeWaste>>,
  entities: ExtractedEntities
): string {
  const header = buildScopeHeader("Analisis Boros & Pengeluaran", entities);

  if (res.txCount === 0) {
    return `${header}\n\nBelum ada pengeluaran tercatat di periode ini. Aman banget, dompetmu belum bocor sama sekali! ✨`;
  }

  const lines: string[] = [
    header,
    "",
    `Total keluar di periode ini: **${formatCurrencyTotals(res.totals)}** (${res.txCount} transaksi).`,
  ];

  if (res.deltaPercentIDR !== null) {
    const arrow = res.deltaPercentIDR > 0 ? "naik" : res.deltaPercentIDR < 0 ? "turun" : "sama";
    const sign = res.deltaPercentIDR > 0 ? "+" : "";
    lines.push(
      `Dibanding ${res.prevLabel} (${formatCurrencyTotals(res.prevTotals)}), pengeluaranmu **${arrow} ${sign}${res.deltaPercentIDR}%**.`
    );
  } else {
    lines.push(`Catatan: data pembanding (${res.prevLabel}) masih kosong.`);
  }

  if (res.topCategories.length > 0) {
    lines.push("", "**Kategori Paling Menguras Saldo:**");
    res.topCategories.forEach((c, idx) => {
      const deltaTxt =
        c.deltaPercent !== null
          ? ` (${c.deltaPercent > 0 ? "+" : ""}${c.deltaPercent}% vs lalu)`
          : "";
      lines.push(
        `${idx + 1}. **${c.category}** — ${formatCurrency(c.amount, c.currency)} (${c.sharePercent}%, ${c.txCount}x)${deltaTxt}`
      );
    });
  }

  if (res.latteFactors.length > 0) {
    lines.push("", "**Deteksi Bocor Halus (Sering Tapi Kecil):**");
    for (const lf of res.latteFactors) {
      lines.push(
        `• **${lf.category}**: **${lf.txCount}x** transaksi dengan rata-rata ${formatCurrency(lf.avgTicket, lf.currency)}/trx (total ${formatCurrency(lf.amount, lf.currency)}).`
      );
    }
  }

  if (res.topTransactions.length > 0) {
    lines.push("", "**Transaksi Tunggal Terbesar:**");
    for (const t of res.topTransactions) {
      lines.push(
        `– ${t.date} • **${t.description}** (${t.category}): ${formatCurrency(t.amount, t.currency)}`
      );
    }
  }

  if (res.uncategorizedRatio > 0.25) {
    const pct = Math.round(res.uncategorizedRatio * 100);
    lines.push(
      "",
      `💡 Catatan: **${pct}%** transaksi di periode ini belum punya kategori, jadi analisis kategori bisa kurang akurat.`
    );
  }

  return lines.join("\n");
}

function formatSummaryResponse(
  res: Awaited<ReturnType<typeof analyzeSummary>>,
  entities: ExtractedEntities
): string {
  const header = buildScopeHeader("Rangkuman Keuangan", entities);
  const totalTx = res.incomeCount + res.expenseCount + res.transferCount;

  if (totalTx === 0) {
    return `${header}\n\nBelum ada transaksi apa pun di periode ini. Yuk mulai catat pemasukan atau pengeluaranmu!`;
  }

  const lines: string[] = [
    header,
    "",
    `• **Pemasukan:** ${formatCurrencyTotals(res.incomeTotals)} (${res.incomeCount}x)`,
    `• **Pengeluaran:** ${formatCurrencyTotals(res.expenseTotals)} (${res.expenseCount}x)`,
    `• **Selisih / Cashflow:** ${formatCurrencyTotals(res.netTotals)}`,
  ];

  if (res.transferCount > 0) {
    lines.push(`• **Transfer antar dompet:** ${res.transferCount}x`);
  }

  if (res.savingRateIDR !== null) {
    const status =
      res.savingRateIDR >= 20
        ? "sehat 👍"
        : res.savingRateIDR > 0
          ? "masih surplus, bisa ditingkatkan lagi"
          : "defisit, perlu direm nih ⚠️";
    lines.push(`• **Rasio Tabungan:** **${res.savingRateIDR}%** (${status})`);
  }

  if (res.expenseDeltaIDR !== null) {
    const sign = res.expenseDeltaIDR > 0 ? "+" : "";
    lines.push(
      `• **Tren Pengeluaran vs ${res.prevLabel}:** **${sign}${res.expenseDeltaIDR}%**`
    );
  }

  if (res.topCategories.length > 0) {
    lines.push("", "**Top 3 Kategori Pengeluaran:**");
    res.topCategories.forEach((c, i) => {
      lines.push(
        `${i + 1}. **${c.category}**: ${formatCurrency(c.amount, c.currency)} (${c.sharePercent}%)`
      );
    });
  }

  if (res.budgetAlerts.length > 0) {
    lines.push("", "**Peringatan Budget:**");
    for (const b of res.budgetAlerts.slice(0, 3)) {
      const tag = b.isOverBudget ? "JEBOL" : "HAMPIR HABIS";
      lines.push(
        `⚠️ **${b.budgetName}** (${tag}): terpakai **${b.usagePercentage}%** (${formatCurrency(b.spentAmount)} / ${formatCurrency(b.allocatedAmount)})`
      );
    }
  }

  return lines.join("\n");
}

function formatListResponse(
  res: Awaited<ReturnType<typeof listTransactions>>,
  entities: ExtractedEntities
): string {
  const typeLabel =
    entities.txType === "income"
      ? "Daftar Pemasukan"
      : entities.txType === "transfer"
        ? "Daftar Transfer"
        : entities.txType === "expense"
          ? "Daftar Pengeluaran"
          : "Daftar Transaksi";
  const header = buildScopeHeader(typeLabel, entities);

  if (res.totalMatches === 0) {
    return `${header}\n\nTidak ada transaksi yang cocok dengan filter tersebut.`;
  }

  const lines: string[] = [
    header,
    "",
    `Ditemukan **${res.totalMatches} transaksi** dengan total **${formatCurrencyTotals(res.totals)}**:`,
    "",
  ];

  res.items.forEach((item, idx) => {
    const prefix = item.type === "income" ? "+" : item.type === "expense" ? "-" : "⇄";
    lines.push(
      `${idx + 1}. **${item.description}** — ${prefix}${formatCurrency(item.amount, item.currency)}`
    );
    lines.push(`   ${item.date} • ${item.category} • ${item.wallet}`);
  });

  if (res.totalMatches > res.items.length) {
    lines.push(
      "",
      `Menampilkan **${res.items.length}** dari **${res.totalMatches}** transaksi. Tambah kata "top 20" atau filter tanggal/nominal jika ingin lebih spesifik.`
    );
  }

  return lines.join("\n");
}

function formatEstimateResponse(
  res: Awaited<ReturnType<typeof analyzeEstimates>>,
  entities: ExtractedEntities
): string {
  const header = buildScopeHeader("Estimasi & Proyeksi Keuangan", entities);
  const lines: string[] = [header, ""];

  // 1. Jika user menanyakan target tabungan nominal tertentu
  if (res.targetEstimate) {
    const t = res.targetEstimate;
    lines.push(`**Estimasi Target ${formatCurrency(t.targetAmount)}:**`);
    if (t.estimatedMonths !== null && t.estimatedTargetLabel) {
      lines.push(
        `• Rata-rata surplus bulananmu (${t.monthsAnalyzed} bulan acuan): **${formatCurrency(t.avgMonthlySurplusIDR)}/bulan**`
      );
      lines.push(
        `• Estimasi tercapai dalam **±${t.estimatedMonths} bulan** (sekitar **${t.estimatedTargetLabel}**).`
      );
    } else {
      lines.push(
        `• Rata-rata surplus bulanan saat ini belum positif (**${formatCurrency(t.avgMonthlySurplusIDR)}/bulan**), jadi waktu tercapainya belum bisa diproyeksikan.`
      );
    }
    lines.push(
      `• Alternatif patokan nabung: **${formatCurrency(t.required6Months)}/bln** (6 bulan) atau **${formatCurrency(t.required12Months)}/bln** (12 bulan).`
    );
    lines.push("");
  }

  // 2. Proyeksi pengeluaran akhir bulan
  lines.push(`**Proyeksi Pengeluaran Akhir ${res.monthLabel}:**`);
  lines.push(
    `• Terpakai s.d. hari ke-${res.elapsedDays}/${res.daysInMonth}: **${formatCurrency(res.monthSpentIDR)}**`
  );
  if (res.outlierAdjustedProjectedIDR !== null) {
    lines.push(
      `• Estimasi realistis (disesuaikan transaksi besar ${res.outlierDescriptions.join(", ")}): **${formatCurrency(res.outlierAdjustedProjectedIDR)}**`
    );
    lines.push(
      `• Proyeksi linear polos: ${formatCurrency(res.linearProjectedIDR)} (terpengaruh lonjakan sekali bayar)`
    );
  } else {
    lines.push(`• Proyeksi pace bulan ini: **${formatCurrency(res.linearProjectedIDR)}**`);
  }
  lines.push(
    `• Benchmark rata-rata 30 hari terakhir: **${formatCurrency(res.rolling30DailyAvgIDR)}/hari** (±${formatCurrency(res.rolling30DailyAvgIDR * res.daysInMonth)}/bulan)`
  );

  if (res.lowSampleWarning) {
    lines.push(
      `⚠️ Catatan: Data bulan ini baru ${res.elapsedDays} hari (${res.activeExpenseDays} hari aktif transaksi), angka proyeksi masih bisa berubah cukup jauh.`
    );
  }

  // 3. Runway saldo dompet
  if (res.walletRunway.length > 0) {
    lines.push("", "**Estimasi Daya Tahan Saldo (Runway):**");
    for (const r of res.walletRunway) {
      if (r.runwayDays !== null) {
        const monthsApprox = (r.runwayDays / 30).toFixed(1);
        lines.push(
          `• **${r.currency}:** Saldo ${formatCurrency(r.totalBalance, r.currency)} dengan burn rate ${formatCurrency(r.dailyBurnRate, r.currency)}/hari cukup untuk **±${r.runwayDays} hari** (~${monthsApprox} bulan).`
        );
      } else {
        lines.push(
          `• **${r.currency}:** Saldo ${formatCurrency(r.totalBalance, r.currency)} (belum ada pola pengeluaran 30 hari terakhir untuk menghitung runway).`
        );
      }
    }
  }

  // 4. Jatah harian aman budget aktif
  if (res.budgetAllowances.length > 0) {
    lines.push("", "**Jatah Aman Harian Budget Aktif:**");
    for (const b of res.budgetAllowances.slice(0, 4)) {
      if (b.isOverBudget) {
        lines.push(
          `• **${b.budgetName}:** Sudah over budget **${formatCurrency(Math.abs(b.remainingAmount))}** (${b.usagePercentage}%).`
        );
      } else {
        lines.push(
          `• **${b.budgetName}** (sisa ${b.daysLeftInCycle} hari): sisa ${formatCurrency(b.remainingAmount)} → aman **${formatCurrency(b.safeDailyAllowance)}/hari**.`
        );
      }
    }
  }

  return lines.join("\n");
}

function formatBudgetResponse(
  res: Awaited<ReturnType<typeof getBudgetStatuses>>,
  entities: ExtractedEntities
): string {
  const header = buildScopeHeader("Status Budget & Anggaran", entities);
  if (res.budgets.length === 0) {
    return `${header}\n\nBelum ada budget yang cocok atau terdaftar. Kamu bisa buat budget baru di menu Anggaran dulu ya!`;
  }

  const lines: string[] = [header, ""];
  for (const b of res.budgets) {
    const statusIcon = b.isOverBudget ? "🚨" : b.usagePercentage >= 80 ? "⚠️" : "✅";
    lines.push(
      `${statusIcon} **${b.budgetName}** (${b.periodLabel}) — **${b.usagePercentage}%**`
    );
    lines.push(
      `   Terpakai ${formatCurrency(b.spentAmount)} / ${formatCurrency(b.allocatedAmount)}`
    );
    if (b.isOverBudget) {
      lines.push(
        `   Melebihi batas sebesar **${formatCurrency(Math.abs(b.remainingAmount))}**`
      );
    } else {
      lines.push(
        `   Sisa **${formatCurrency(b.remainingAmount)}** (${b.daysLeftInCycle} hari lagi • aman **${formatCurrency(b.safeDailyAllowance)}/hari**)`
      );
    }
  }

  return lines.join("\n");
}

async function formatWalletBalanceResponse(entities: ExtractedEntities): Promise<string> {
  const { wallets, totalsByCurrency } = await getWalletBalances();
  if (wallets.length === 0) {
    return "Kamu belum punya dompet aktif. Tambah dompet dulu di menu Dompet atau Profil ya!";
  }

  const targetWallets = entities.walletId
    ? wallets.filter((w) => w.id === entities.walletId)
    : wallets;

  const lines: string[] = [
    `🔍 **Data:** Saldo Dompet Aktif (${targetWallets.length} dompet)`,
    "",
  ];

  if (!entities.walletId) {
    lines.push(`**Total Saldo:** ${formatCurrencyTotals(totalsByCurrency)}`, "");
  }

  lines.push("**Rincian per Dompet:**");
  for (const w of targetWallets) {
    lines.push(`• **${w.name}:** ${formatCurrency(w.balance, w.currency)}`);
  }

  return lines.join("\n");
}

async function formatTipsResponse(now: Date): Promise<string> {
  const monthStart = format(startOfMonth(now), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(now), "yyyy-MM-dd");
  const monthLabel = format(now, "MMMM yyyy", { locale: idLocale });

  const txs = await db.transactions
    .where("date")
    .between(monthStart, monthEnd, true, true)
    .toArray();
  const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const ratio = income > 0 ? Math.round((expense / income) * 100) : null;

  const lines: string[] = [
    `🔍 **Data:** Ringkasan Rasio ${monthLabel}`,
    "",
    "**Tips Keuangan Praktis untuk Kamu:**",
  ];

  if (ratio !== null) {
    lines.push(
      `• Bulan ini pengeluaranmu sudah **${ratio}%** dari total pemasukan (${formatCurrency(expense)} dari ${formatCurrency(income)}).`
    );
  }
  lines.push(
    "• Patokan sehat **70/20/10**: maksimal 70% kebutuhan & gaya hidup, minimal 20% tabungan/investasi, dan 10% dana darurat.",
    "• Coba tanya **\"Mana pengeluaran paling boros?\"** untuk lihat kategori yang diam-diam sering bocor."
  );

  return lines.join("\n");
}

export function buildOfflineFallbackMessage(): string {
  return [
    "📡 **Mode Offline Aktif (Data Lokal)**",
    "",
    "Pertanyaan ini butuh analisis bebas dari Cloud AI, sedangkan perangkatmu sedang offline (atau Cloud AI belum aktif).",
    "",
    "Tapi tenang, aku tetap bisa jawab akurat dari data transaksimu! Coba tanya seperti ini:",
    "• **\"Mana pengeluaran paling boros bulan ini?\"**",
    "• **\"Rangkuman keuangan bulan lalu\"**",
    "• **\"List pengeluaran di atas 50rb\"**",
    "• **\"Estimasi pengeluaran akhir bulan\"**",
    "• **\"Kalau mau nabung 5jt butuh berapa bulan?\"**",
    "• **\"Cek status budgetku\"** atau **\"Beli kopi 25rb pake Kas\"**",
  ].join("\n");
}

/**
 * Jalankan NLU lokal + mesin analitik Dexie untuk menjawab query berbasis data secara offline/instan.
 */
export async function handleOfflineQuery(
  query: string,
  now: Date = new Date()
): Promise<OfflineQueryResult> {
  const [categories, wallets, userProfile] = await Promise.all([
    db.categories.toArray(),
    db.wallets.toArray(),
    db.user_profile.get(1),
  ]);

  const classification = classifyIntent(query, categories, wallets, now);
  const { intent, confidence, entities } = classification;

  if (intent === "UNKNOWN") {
    return { handled: false, intent, confidence, text: "" };
  }

  let text = "";

  switch (intent) {
    case "GREETING": {
      const name = userProfile?.name ? ` ${userProfile.name}` : "";
      text = [
        `Halo${name}! 👋 Aku **Luna**. Aku siap bantu olah data keuanganmu secara instan (jalan lancar saat offline juga!).`,
        "",
        "Kamu bisa langsung tanya:",
        "• \"Mana pengeluaran paling boros?\"",
        "• \"Rangkuman keuangan bulan ini\"",
        "• \"List pengeluaran di atas 50rb\"",
        "• \"Estimasi pengeluaran akhir bulan\"",
        "• \"Cek status budgetku\" atau langsung catat \"Beli kopi 25rb\"",
      ].join("\n");
      break;
    }
    case "HELP": {
      text = [
        "**Kemampuan Lokal Luna (100% Data Valid & Jalan Offline):**",
        "1. **Cek Boros:** \"Mana yang boros bulan ini?\", \"Pengeluaran paling boros bulan lalu\"",
        "2. **Rangkuman:** \"Rangkuman keuangan minggu lalu\", \"Rekap bulan ini\"",
        "3. **List & Filter:** \"List pengeluaran di atas 50rb\", \"Daftar jajan kopi bulan ini\"",
        "4. **Estimasi & Target:** \"Estimasi pengeluaran akhir bulan\", \"Nabung 5jt butuh berapa bulan?\"",
        "5. **Saldo & Budget:** \"Total saldo dompetku\", \"Cek budget makan\"",
        "6. **Catat Cepat:** \"Beli bakso 20rb kemarin pake Kas\"",
      ].join("\n");
      break;
    }
    case "WASTE_ANALYSIS": {
      const res = await analyzeWaste(entities, now);
      text = formatWasteResponse(res, entities);
      break;
    }
    case "SUMMARY": {
      const res = await analyzeSummary(entities, now);
      text = formatSummaryResponse(res, entities);
      break;
    }
    case "LIST_TX": {
      const res = await listTransactions(entities);
      text = formatListResponse(res, entities);
      break;
    }
    case "ESTIMATE": {
      const res = await analyzeEstimates(entities, now);
      text = formatEstimateResponse(res, entities);
      break;
    }
    case "BUDGET_STATUS": {
      const res = await getBudgetStatuses(
        entities.categoryName ? { category: entities.categoryName } : {},
        now
      );
      text = formatBudgetResponse(res, entities);
      break;
    }
    case "WALLET_BALANCE": {
      text = await formatWalletBalanceResponse(entities);
      break;
    }
    case "TIPS": {
      text = await formatTipsResponse(now);
      break;
    }
  }

  return {
    handled: true,
    intent,
    confidence,
    text,
  };
}
