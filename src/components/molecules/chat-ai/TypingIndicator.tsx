import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex gap-2 px-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-ai-violet-surface text-ai-violet">
        <Bot size={15} strokeWidth={2.5} />
      </div>
      <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card px-3.5 py-2.5 shadow-brutal-sm flex items-center gap-1.5">
        <div className="h-2 w-2 rounded-[2px] border border-ink-primary bg-ai-violet animate-brutal-box-1" />
        <div className="h-2 w-2 rounded-[2px] border border-ink-primary bg-ai-violet animate-brutal-box-2" />
        <div className="h-2 w-2 rounded-[2px] border border-ink-primary bg-ai-violet animate-brutal-box-3" />
      </div>
    </div>
  );
}