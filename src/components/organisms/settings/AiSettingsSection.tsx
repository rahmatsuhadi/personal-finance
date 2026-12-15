import { useState, useEffect } from "react";
import { Sparkles, Eye, EyeOff, KeyRound, Check, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { getAiConfig, saveAiConfig } from "@/lib/aiConfig";

export function AiSettingsSection() {
  const [apiKey, setApiKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    const config = getAiConfig();
    setApiKey(config.apiKey);
    setEnabled(config.enabled);
  }, []);

  function handleToggleEnabled() {
    const nextState = !enabled;
    setEnabled(nextState);
    saveAiConfig({ apiKey, enabled: nextState });
    toast.success(nextState ? "Integrasi AI diaktifkan!" : "Integrasi AI dimatikan (mode offline).");
  }

  function handleSave() {
    saveAiConfig({ apiKey, enabled });
    toast.success("Konfigurasi API Key berhasil disimpan!");
  }

  return (
    <div className="px-4">
      <div className="flex items-center justify-between mb-2.5">
        <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
          Integrasi Backend AI
        </p>
        <div className="flex items-center gap-1 rounded-full border-[1.5px] border-ink-primary bg-ai-violet-surface text-ai-violet px-2.5 py-0.5 text-[11px] font-bold">
          <Sparkles size={11} strokeWidth={2.5} />
          Chat & Scanner
        </div>
      </div>

      <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-4 shadow-brutal-md space-y-4">
        {/* Toggle Switch */}
        <div className="flex items-center justify-between gap-3 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-canvas p-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {enabled ? (
              <ShieldCheck size={18} className="shrink-0 text-sem-income" strokeWidth={2.5} />
            ) : (
              <ShieldOff size={18} className="shrink-0 text-sem-expense" strokeWidth={2.5} />
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-primary">
                Status Integrasi AI
              </p>
              <p className="text-[11px] text-ink-muted">
                {enabled
                  ? "Aktif (Full AI Chat & Scanner)"
                  : "Nonaktif (Fitur scanner disembunyikan & chat terbatas)"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggleEnabled}
            className={`w-11 h-6 shrink-0 flex items-center rounded-full border-[1.5px] border-ink-primary p-0.5 transition-colors cursor-pointer ${
              enabled ? "bg-brand-lime justify-end" : "bg-surface-subtle justify-start"
            }`}
            aria-label="Toggle AI Status"
          >
            <div className="w-4 h-4 rounded-full bg-ink-primary" />
          </button>
        </div>

        {/* API Key */}
        <div>
          <label className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted flex items-center gap-1.5 mb-1.5">
            <KeyRound size={13} strokeWidth={2.5} />
            Backend API Key
          </label>
          <div className="relative flex items-center">
            <input
              type={showKey ? "text" : "password"}
              placeholder="Masukkan API Key..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card py-2.5 pl-3 pr-9 text-xs font-mono font-medium text-ink-primary shadow-brutal-sm outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2.5 text-ink-muted hover:text-ink-primary cursor-pointer"
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <p className="text-[11px] text-ink-muted mt-1.5">
            Kunci akses untuk mengamankan komunikasi dengan server backend Persona Finance.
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
            Simpan Pengaturan
          </BrutalButton>
        </div>
      </div>
    </div>
  );
}
