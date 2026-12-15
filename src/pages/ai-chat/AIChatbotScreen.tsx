import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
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

export function AIChatbotScreen() {
  const navigate = useNavigate();
  const chat = useChatHistory();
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

  const statusLabel = chat.isTyping
    ? "Sedang berpikir..."
    : !isOnline
      ? "Mode Offline • Data Lokal"
      : hasCloudAi
        ? "Online • Lokal + Cloud AI"
        : "Mode Lokal • Data Valid";

  const statusClass = chat.isTyping
    ? "text-ai-violet animate-pulse"
    : !isOnline
      ? "text-sem-warning"
      : "text-ink-muted";

  const handleEdit = (tx: ParsedTransaction) => {
    navigate("/add", { state: { initialTx: tx } });
  };

  return (
    <div className="flex flex-col h-dvh bg-surface-canvas">
      {/* Header Maskot Luna & Status */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b-[1.5px] border-ink-primary bg-surface-card px-4 pt-[calc(var(--safe-top)+12px)] pb-3">
        <div className="flex items-center gap-3 min-w-0">
          <Mascot isThinking={chat.isTyping} size="md" />
          <div className="flex flex-col min-w-0">
            <h1 className="font-display text-base font-bold text-ink-primary leading-tight truncate">
              Luna
            </h1>
            <span
              className={cn(
                "text-[11px] font-semibold leading-none mt-0.5",
                statusClass
              )}
            >
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Tombol Tutup Chat */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-sm cursor-pointer"
          aria-label="Tutup Chat"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {chat.messages.map((msg, index) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isTyping={chat.isTyping && index === chat.messages.length - 1}
            onConfirm={chat.confirmTransaction}
            onCancel={chat.cancelTransaction}
            onEdit={handleEdit}
          />
        ))}

        <div ref={chat.bottomRef} />
      </div>

      {/* Recommended Prompts */}
      {chat.messages.length <= 2 && !chat.isTyping && (
        <div className="flex gap-2 overflow-x-auto px-4 pt-1 pb-3 no-scrollbar">
          {RECOMMENDED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => chat.sendMessage(prompt)}
              className="shrink-0 rounded-full border-[1.5px] border-ink-primary bg-surface-card px-3 py-1.5 text-xs font-bold text-ink-primary tactile-sm whitespace-nowrap cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <ChatInputBar
        onSend={chat.sendMessage}
        disabled={chat.isTyping}
      />
    </div>
  );
}
