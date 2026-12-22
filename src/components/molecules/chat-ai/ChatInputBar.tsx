import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export interface ChatInputBarProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function ChatInputBar({ onSend, disabled, className }: ChatInputBarProps) {
  const [input, setInput] = useState("");
  const canSend = Boolean(input.trim()) && !disabled;

  const handleSend = () => {
    if (!canSend) return;
    onSend(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2 border-t-[1.5px] border-ink-primary bg-surface-card px-4 py-3",
        className
      )}
      style={{ paddingBottom: "calc(var(--safe-bottom) + 12px)" }}
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Tanya soal keuanganmu"
        disabled={disabled}
        aria-label="Pesan untuk Luna"
        className={cn(
          "min-w-0 flex-1 rounded-[8px] border border-ink-primary bg-surface-canvas px-3.5 py-2.5",
          "text-sm font-medium text-ink-primary placeholder:text-ink-muted",
          "outline-none transition-colors focus:border-[1.5px] focus:bg-surface-card",
          disabled && "opacity-60"
        )}
      />
      <button
        type="button"
        onClick={handleSend}
        disabled={!canSend}
        aria-label="Kirim pesan"
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px]",
          canSend
            ? "cursor-pointer border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary tactile-sm"
            : "cursor-not-allowed border border-ink-primary/40 bg-surface-subtle text-ink-muted opacity-60"
        )}
      >
        <Send size={16} strokeWidth={2.25} />
      </button>
    </div>
  );
}
