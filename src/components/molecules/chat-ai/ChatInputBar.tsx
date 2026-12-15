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

  const handleSend = () => {
    if (!input.trim() || disabled) return;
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
        "flex gap-2 border-t-[1.5px] border-ink-primary bg-surface-card px-4 py-3",
        className
      )}
      style={{ paddingBottom: "calc(var(--safe-bottom) + 12px)" }}
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Tanya sesuatu tentang keuanganmu..."
        disabled={disabled}
        className={cn(
          "flex-1 rounded-[6px] border-[1.5px] border-ink-primary bg-surface-canvas px-3.5 py-2.5",
          "text-sm font-medium text-ink-primary placeholder:text-ink-muted/60",
          "shadow-brutal-sm outline-none transition-all duration-75",
          "focus:bg-surface-card focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]",
          disabled && "opacity-50"
        )}
      />
      <button
        type="button"
        onClick={handleSend}
        disabled={!input.trim() || disabled}
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary",
          input.trim() && !disabled
            ? "bg-ai-violet text-white tactile-sm cursor-pointer"
            : "bg-surface-subtle text-ink-muted opacity-50 cursor-not-allowed"
        )}
      >
        <Send size={16} strokeWidth={2.5} />
      </button>
    </div>
  );
}
