import { Mascot } from "@/components/atoms/Mascot";

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4">
      <Mascot size="sm" isThinking showStatus={false} />
      <div
        className="flex items-center gap-2 rounded-[8px] border border-ink-primary bg-surface-card px-3 py-2"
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
    </div>
  );
}
