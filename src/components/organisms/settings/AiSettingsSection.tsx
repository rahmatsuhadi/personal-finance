import { useState } from "react";
import {
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Check,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { toast } from "sonner";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { StatusIndicator } from "@/components/atoms/StatusIndicator";
import { getAiConfig, saveAiConfig } from "@/lib/aiConfig";
import { cn } from "@/lib/utils";

export function AiSettingsSection() {
  const [initialConfig] = useState(() => getAiConfig());
  const [apiKey, setApiKey] = useState(initialConfig.apiKey);
  const [enabled, setEnabled] = useState(initialConfig.enabled);
  const [showKey, setShowKey] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  function handleToggleEnabled() {
    const nextState = !enabled;
    setEnabled(nextState);
    saveAiConfig({ apiKey, enabled: nextState });
    toast.success(
      nextState
        ? "Integrasi AI diaktifkan."
        : "Integrasi AI dimatikan (mode offline)."
    );
  }

  function handleSave() {
    saveAiConfig({ apiKey, enabled });
    toast.success("Konfigurasi API key berhasil disimpan.");
  }

  return (
    <div className="px-4">
      <div className="rounded-[8px] border border-ink-primary bg-surface-card overflow-hidden">
        {/* Accordion Header Row */}
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left tactile-flat cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink-primary leading-tight">
              Integrasi AI (Lanjutan)
            </p>
            <p className="text-xs text-ink-muted leading-tight mt-0.5 truncate">
              {enabled
                ? "Chat dan scanner terhubung ke backend"
                : "Mode lokal aktif, API key opsional"}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={cn(
                "rounded-[4px] border border-ink-primary px-2 py-0.5",
                enabled ? "bg-surface-sand" : "bg-surface-card"
              )}
            >
              <StatusIndicator
                status={enabled ? "success" : "offline"}
                label={enabled ? "Aktif" : "Mode offline"}
              />
            </div>
            <ChevronDown
              size={16}
              strokeWidth={2}
              className={cn(
                "text-ink-muted transition-transform duration-150",
                isExpanded && "rotate-180"
              )}
            />
          </div>
        </button>

        {/* Collapsible Content */}
        {isExpanded && (
          <div className="border-t border-divider p-3.5 space-y-4">
            {/* Toggle Switch */}
            <div className="flex items-center justify-between gap-3 rounded-[8px] border border-ink-primary bg-surface-canvas p-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {enabled ? (
                  <ShieldCheck
                    size={18}
                    className="shrink-0 text-sem-income"
                    strokeWidth={2}
                  />
                ) : (
                  <ShieldOff
                    size={18}
                    className="shrink-0 text-ink-muted"
                    strokeWidth={2}
                  />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink-primary">
                    Status integrasi AI
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {enabled
                      ? "Aktif untuk chat dan pemindai nota"
                      : "Nonaktif, pemindai nota disembunyikan"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label="Ubah status integrasi AI"
                onClick={handleToggleEnabled}
                className={cn(
                  "w-11 h-6 shrink-0 flex items-center rounded-full border border-ink-primary p-0.5 transition-colors cursor-pointer",
                  enabled
                    ? "bg-brand-lime justify-end"
                    : "bg-surface-subtle justify-start"
                )}
              >
                <div className="w-4 h-4 rounded-full border border-ink-primary bg-ink-primary" />
              </button>
            </div>

            {/* API Key Input */}
            <div>
              <label
                htmlFor="ai-backend-api-key"
                className="text-xs font-semibold text-ink-muted flex items-center gap-1.5 mb-1.5"
              >
                <KeyRound size={13} strokeWidth={2} />
                Backend API key
              </label>
              <div className="relative flex items-center">
                <input
                  id="ai-backend-api-key"
                  type={showKey ? "text" : "password"}
                  placeholder="Masukkan API key..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full rounded-[8px] border border-ink-primary bg-surface-card py-2.5 pl-3 pr-9 font-mono text-xs font-medium text-ink-primary outline-none focus:border-[1.5px]"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? "Sembunyikan API key" : "Tampilkan API key"}
                  className="absolute right-2.5 text-ink-muted hover:text-ink-primary cursor-pointer"
                >
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <p className="text-[11px] text-ink-muted mt-1.5 leading-relaxed">
                Kunci akses opsional untuk mengamankan komunikasi dengan server
                backend Kanti Arta.
              </p>
            </div>

            {/* Action Button */}
            <div className="pt-3 border-t border-divider flex justify-end">
              <BrutalButton
                variant="primary"
                size="sm"
                onClick={handleSave}
                className="flex items-center gap-1.5"
              >
                <Check size={14} strokeWidth={2.5} />
                Simpan pengaturan
              </BrutalButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
