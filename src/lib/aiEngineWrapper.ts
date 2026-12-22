import { db } from "@/db/db";
import type { AiResponseResult } from "@/types";
import { parseTransactionQuery } from "@/utils/aiParser";
import { getLowTokenSnapshot, getWeeklyExpenseAggregate } from "@/lib/ai/contextAggregator";
import { getAiConfig, sendBackendChat } from "@/lib/aiConfig";
import { streamBackendChat, type StreamEventCallbacks } from "@/lib/ai/streamEngine";
import {
  buildOfflineFallbackMessage,
  handleOfflineQuery,
} from "@/lib/ai/offline/offlineResponder";

function isOfflineNow(): boolean {
  return typeof navigator !== "undefined" && !navigator.onLine;
}

function isNetworkOrTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    error.name === "AbortError" ||
    error.name === "TypeError" ||
    msg.includes("failed to fetch") ||
    msg.includes("network") ||
    msg.includes("timeout")
  );
}

// Eksekusi streaming chat dengan arsitektur Local-First (Opsi 1)
export async function generateAiResponseStream(
  query: string,
  callbacks: StreamEventCallbacks,
  history: Array<{ role: string; content?: string | null }> = []
): Promise<AiResponseResult> {
  // 1. Cek format pencatatan transaksi lokal (aman dari pertanyaan analitis)
  const parsed = await parseTransactionQuery(query);
  if (parsed && parsed.amount > 0) {
    const text =
      "Aku mendeteksi kamu ingin mencatat transaksi baru. Harap konfirmasi detail di bawah ini ya!";
    callbacks.onDelta?.(text);
    return {
      text,
      metadata: {
        type: "transaction_confirmation",
        data: parsed,
        isApproved: false,
      },
    };
  }

  // 2. Jalankan NLU & Analytics Engine Lokal (Local-First: jalan instan saat online & offline)
  const offlineRes = await handleOfflineQuery(query);
  if (offlineRes.handled) {
    callbacks.onDelta?.(offlineRes.text);
    return { text: offlineRes.text };
  }

  // 3. Cek konektivitas sebelum menyentuh jaringan
  if (isOfflineNow()) {
    const fallback = buildOfflineFallbackMessage();
    callbacks.onDelta?.(fallback);
    return { text: fallback };
  }

  // 4. Cek apakah integrasi backend Cloud AI aktif untuk pertanyaan bebas di luar jangkauan lokal
  const aiConfig = getAiConfig();
  if (!aiConfig.enabled || !aiConfig.apiKey.trim()) {
    const notice = [
      "ℹ️ Pertanyaan bebas seperti ini butuh Cloud AI (bisa diaktifkan dengan API Key di menu **Pengaturan**).",
      "",
      "Untuk sekarang, kamu tetap bisa tanya semua hal berbasis data valid secara lokal & offline — misalnya cek boros, rangkuman, list transaksi, estimasi akhir bulan, saldo, dan status budget!",
    ].join("\n");
    callbacks.onDelta?.(notice);
    return { text: notice };
  }

  // 5. Stream ke backend dengan native SSE & tool execution
  try {
    const userProfile = await db.user_profile.get(1);
    const localUserName = userProfile?.name || "User";
    const localFinancialContext = await getLowTokenSnapshot();

    let confirmationMetadata: AiResponseResult["metadata"] = undefined;

    const streamResult = await streamBackendChat(
      {
        message: query,
        userName: localUserName,
        financialContext: localFinancialContext as unknown as Record<string, unknown>,
        history,
      },
      {
        onDelta: callbacks.onDelta,
        onToolCall: (tc) => {
          callbacks.onToolCall?.(tc);
          if (tc.name === "prepareTransaction") {
            try {
              const parsedArgs = JSON.parse(tc.arguments);
              confirmationMetadata = {
                type: "transaction_confirmation",
                data: {
                  type: parsedArgs.type || "expense",
                  amount: Number(parsedArgs.amount) || 0,
                  description: parsedArgs.description || "Transaksi",
                  category: parsedArgs.category || "Lainnya",
                  walletName: parsedArgs.walletName || parsedArgs.fromWalletName || "",
                  date: parsedArgs.date || new Date().toISOString().split("T")[0],
                },
                isApproved: false,
              };
            } catch {
              // Abaikan jika argument parsing gagal
            }
          }
        },
      }
    );

    let finalText = streamResult.text;
    if (!finalText && confirmationMetadata) {
      finalText = `Aku mendeteksi kamu ingin mencatat transaksi baru: "${confirmationMetadata.data.description}". Apakah detail ini sudah sesuai?`;
      callbacks.onDelta?.(finalText);
    } else if (!finalText) {
      finalText = "Maaf, aku tidak menemukan data terkait pertanyaan tersebut.";
      callbacks.onDelta?.(finalText);
    }

    return {
      text: finalText,
      metadata: confirmationMetadata,
    };
  } catch (error) {
    console.error("Stream Backend Chat Failed:", error);
    if (isOfflineNow() || isNetworkOrTimeoutError(error)) {
      const fallback = `⚠️ Cloud AI tidak terjangkau saat ini (koneksi lambat/terputus).\n\n${buildOfflineFallbackMessage()}`;
      callbacks.onDelta?.(fallback);
      return { text: fallback };
    }
    const errMsg = error instanceof Error ? error.message : "Terjadi kesalahan saat memanggil AI.";
    const failText = `🤔 Luna mengalami kendala saat streaming AI: ${errMsg}`;
    callbacks.onDelta?.(failText);
    return { text: failText };
  }
}

// Proses query user batch (non-streaming fallback)
export async function generateAiResponseExtended(query: string): Promise<AiResponseResult> {
  // 1. Cek format pencatatan transaksi lokal
  const parsed = await parseTransactionQuery(query);
  if (parsed && parsed.amount > 0) {
    return {
      text: "Aku mendeteksi kamu ingin mencatat transaksi baru. Harap konfirmasi detail di bawah ini ya!",
      metadata: {
        type: "transaction_confirmation",
        data: parsed,
        isApproved: false,
      },
    };
  }

  // 2. Jalankan NLU & Analytics Engine Lokal
  const offlineRes = await handleOfflineQuery(query);
  if (offlineRes.handled) {
    return { text: offlineRes.text };
  }

  // 3. Cek konektivitas sebelum menyentuh jaringan
  if (isOfflineNow()) {
    return { text: buildOfflineFallbackMessage() };
  }

  // 4. Cek apakah integrasi backend AI aktif
  const aiConfig = getAiConfig();
  if (!aiConfig.enabled || !aiConfig.apiKey.trim()) {
    return {
      text: "ℹ️ Pertanyaan bebas butuh Cloud AI di menu **Pengaturan**. Untuk data keuanganmu (cek boros, rangkum, list, estimasi, budget, saldo), semua sudah jalan 100% lokal & offline!",
    };
  }

  // 5. Panggil Backend API Persona Finance
  try {
    const userProfile = await db.user_profile.get(1);
    const localUserName = userProfile?.name || "User";
    const localFinancialContext = await getLowTokenSnapshot();

    let additionalContext = {};
    const lowerQuery = query.toLowerCase();
    if (
      lowerQuery.includes("boros") ||
      lowerQuery.includes("analisis") ||
      lowerQuery.includes("pengeluaran minggu")
    ) {
      additionalContext = {
        weeklyExpenseAggregate: await getWeeklyExpenseAggregate(),
      };
    }

    const res = await sendBackendChat({
      message: query,
      userName: localUserName,
      financialContext: { ...localFinancialContext, ...additionalContext },
    });

    return {
      text: res.text,
      metadata: res.metadata,
    };
  } catch (error) {
    console.error("Backend Chat API Failed:", error);
    if (isOfflineNow() || isNetworkOrTimeoutError(error)) {
      return {
        text: `⚠️ Cloud AI tidak terjangkau saat ini (koneksi lambat/terputus).\n\n${buildOfflineFallbackMessage()}`,
      };
    }
    const errMsg = error instanceof Error ? error.message : "Terjadi kesalahan saat memanggil AI.";
    return {
      text: `🤔 Luna mengalami kendala saat menghubungi AI: ${errMsg}\n\nPastikan API Key di Pengaturan sudah tepat dan backend server sedang berjalan.`,
    };
  }
}
