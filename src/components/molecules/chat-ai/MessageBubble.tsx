import type { Message, ParsedTransaction } from "@/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Mascot } from "@/components/atoms/Mascot";
import { TxConfirmCard } from "./TxConfirmCard";

interface MessageBubbleProps {
  msg: Message;
  isTyping?: boolean;
  onConfirm?: (id: string) => void;
  onCancel?: (id: string) => void;
  onEdit?: (tx: ParsedTransaction) => void;
}

export default function MessageBubble({
  msg,
  isTyping,
  onConfirm,
  onCancel,
  onEdit,
}: MessageBubbleProps) {
  const isUser = msg.role === "user";
  const hasConfirmCard = msg.metadata?.type === "transaction_confirmation";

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
        "flex items-start gap-2 px-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar Luna */}
      {!isUser && (
        <Mascot
          size="sm"
          isThinking={Boolean(isTyping && !msg.content)}
          showStatus={false}
          className="mt-0.5"
        />
      )}

      {/* Bubble */}
      <div
        className={cn(
          "min-w-0 rounded-[8px] border border-ink-primary text-[14px] font-medium leading-relaxed text-ink-primary",
          isUser
            ? "max-w-[82%] bg-surface-sand px-3.5 py-2.5"
            : hasConfirmCard
              ? "flex-1 bg-surface-card p-2.5"
              : "max-w-[84%] bg-surface-card px-3.5 py-2.5"
        )}
      >
        {msg.content ? (
          <div className={hasConfirmCard ? "px-1" : undefined}>
            {renderContent(msg.content)}
          </div>
        ) : isTyping ? (
          <div
            className="flex items-center gap-2 py-0.5"
            aria-label="Luna sedang memproses"
          >
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-none border border-ink-primary bg-ink-primary animate-brutal-box-1" />
              <div className="h-2 w-2 rounded-none border border-ink-primary bg-sem-income animate-brutal-box-2" />
              <div className="h-2 w-2 rounded-none border border-ink-primary bg-brand-lime animate-brutal-box-3" />
            </div>
            <span className="text-[12px] font-medium text-ink-muted">
              Luna memproses
            </span>
          </div>
        ) : (
          <p className="text-[12px] italic text-ink-muted">
            Tidak ada tanggapan.
          </p>
        )}

        {hasConfirmCard && msg.metadata && (
          <TxConfirmCard
            tx={msg.metadata.data}
            isApproved={msg.metadata.isApproved}
            onCancel={() => onCancel?.(msg.id)}
            onConfirm={() => onConfirm?.(msg.id)}
            onEdit={() => onEdit?.(msg.metadata!.data)}
          />
        )}

        <p
          className={cn(
            "mt-1.5 font-mono text-[11px] font-medium tabular-nums text-ink-muted",
            isUser && "text-right",
            hasConfirmCard && "px-1"
          )}
        >
          {format(msg.timestamp, "HH:mm")}
        </p>
      </div>
    </div>
  );
}
