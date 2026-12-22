import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParsedTransaction } from "@/types";
import { getAiConfig } from "@/lib/aiConfig";
import { Mascot } from "@/components/atoms/Mascot";

import MessageBubble from "@/components/molecules/chat-ai/MessageBubble";
import { ChatInputBar } from "@/components/molecules/chat-ai/ChatInputBar";

import { useChatHistory } from "@/hooks/useChatHistory";

const RECOMMENDED_PROMPTS = [
  "Mana pengeluaran paling boros?",
  "Rangkuman keuangan bulan ini",
  "Estimasi pengeluaran akhir bulan",
  "List pengeluaran di atas 50rb",
  "Cek status budgetku",
  "Total saldo dompetku",
];

interface AIChatSessionProps {
  onClear: () => void;
}

function AIChatSession({ onClear }: AIChatSessionProps) {
  const navigate = useNavigate();
  const {
    messages,
    isTyping,
    bottomRef,
    sendMessage,
    confirmTransaction,
    cancelTransaction,
  } = useChatHistory();
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const aiConfig = getAiConfig();
  const hasCloudAi = Boolean(aiConfig.enabled && aiConfig.apiKey.trim());

  const statusLabel = isTyping
    ? "Luna memproses"
    : !isOnline
      ? "Mode offline, data lokal"
      : hasCloudAi
        ? "Terhubung ke AI"
        : "Mode lokal, data tersimpan";

  const statusDotClass = isTyping
    ? "bg-brand-lime border border-ink-primary animate-pulse"
    : !isOnline
      ? "bg-ink-primary"
      : "bg-sem-income";

  const handleEdit = (tx: ParsedTransaction) => {
    navigate("/add", { state: { initialTx: tx } });
  };

  const canClear = !isTyping && messages.length > 1;

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas">
      {/* Header Maskot Luna & Status */}
      <header className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b-[1.5px] border-ink-primary bg-surface-card px-4 pt-[calc(var(--safe-top)+12px)] pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-flat"
            aria-label="Kembali"
          >
            <ArrowLeft size={18} strokeWidth={2} />
          </button>

          <Mascot isThinking={isTyping} size="sm" showStatus={false} />

          <div className="flex min-w-0 flex-col">
            <h1 className="truncate font-display text-[16px] font-bold leading-tight text-ink-primary">
              Luna
            </h1>
            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-medium leading-none text-ink-muted">
              <span
                className={cn("h-2 w-2 shrink-0 rounded-none", statusDotClass)}
                aria-hidden="true"
              />
              <span className="truncate">{statusLabel}</span>
            </span>
          </div>
        </div>

        {/* Tombol Bersihkan Percakapan */}
        <button
          type="button"
          onClick={onClear}
          disabled={!canClear}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary tactile-flat disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Bersihkan percakapan"
          title="Bersihkan percakapan"
        >
          <Trash2 size={16} strokeWidth={2} />
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 space-y-3.5 overflow-y-auto py-4">
        {messages.map((msg, index) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isTyping={isTyping && index === messages.length - 1}
            onConfirm={confirmTransaction}
            onCancel={cancelTransaction}
            onEdit={handleEdit}
          />
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Recommended Prompts */}
      {messages.length <= 2 && !isTyping && (
        <div className="flex gap-2 overflow-x-auto px-4 pt-1 pb-2.5 no-scrollbar">
          {RECOMMENDED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="whitespace-nowrap shrink-0 cursor-pointer rounded-[6px] border border-ink-primary bg-surface-card px-3 py-1.5 text-[11px] font-semibold text-ink-primary tactile-flat"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <ChatInputBar onSend={sendMessage} disabled={isTyping} />
    </div>
  );
}

export function AIChatbotScreen() {
  const [sessionKey, setSessionKey] = useState(0);

  return (
    <AIChatSession
      key={sessionKey}
      onClear={() => setSessionKey((prev) => prev + 1)}
    />
  );
}
