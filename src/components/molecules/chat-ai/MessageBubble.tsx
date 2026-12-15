import type { Message, ParsedTransaction } from "@/types";
import { Bot } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { TxConfirmCard } from "./TxConfirmCard";

interface MessageBubbleProps {
  msg: Message;
  isTyping?: boolean;
  onConfirm?: (id: string) => void;
  onCancel?: (id: string) => void;
  onEdit?: (tx: ParsedTransaction) => void;
}

export default function MessageBubble({ msg, isTyping, onConfirm, onCancel, onEdit }: MessageBubbleProps) {
  const isUser = msg.role === "user";

  const renderContent = (content: string) => {
    return content.split("\n").map((line, i) => {
      const parts = line.split(/\*\*(.+?)\*\*/g);
      return (
        <p key={i} className={i > 0 ? "mt-1" : ""}>
          {parts.map((part, j) =>
            j % 2 === 1 ? <strong key={j}>{part}</strong> : part
          )}
        </p>
      );
    });
  };

  return (
    <div
      className={cn(
        "flex gap-2 px-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-ai-violet-surface text-ai-violet mt-1">
          <Bot size={15} strokeWidth={2.5} />
        </div>
      )}

      {/* Bubble */}
      <div
        className={cn(
          "max-w-[82%] rounded-[8px] border-[1.5px] border-ink-primary px-3.5 py-2.5",
          "text-sm font-medium leading-relaxed shadow-brutal-sm text-ink-primary",
          isUser ? "bg-brand-lime" : "bg-surface-card"
        )}
      >
        {msg.content ? (
          renderContent(msg.content)
        ) : isTyping ? (
          // Animasi kotak mengetik hanya ketika stream/proses masih aktif
          <div className="flex items-center gap-1.5 py-1.5" aria-label="Luna sedang mengetik">
            <div className="h-2 w-2 rounded-[2px] border border-ink-primary bg-ai-violet animate-brutal-box-1" />
            <div className="h-2 w-2 rounded-[2px] border border-ink-primary bg-ai-violet animate-brutal-box-2" />
            <div className="h-2 w-2 rounded-[2px] border border-ink-primary bg-ai-violet animate-brutal-box-3" />
          </div>
        ) : (
          // Fallback bila proses selesai tanpa isi
          <p className="italic text-ink-muted">Tidak ada tanggapan.</p>
        )}

        {msg.metadata?.type === "transaction_confirmation" && (
          <TxConfirmCard
            tx={msg.metadata.data}
            isApproved={msg.metadata.isApproved}
            onCancel={() => onCancel?.(msg.id)}
            onConfirm={() => onConfirm?.(msg.id)}
            onEdit={() => onEdit?.(msg.metadata!.data)}
          />
        )}

        <p className="text-[11px] font-semibold text-ink-muted mt-1.5 tabular-nums">
          {format(msg.timestamp, "HH:mm")}
        </p>
      </div>
    </div>
  );
}