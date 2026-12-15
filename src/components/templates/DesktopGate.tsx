import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { BrutalButton } from "@/components/atoms/BrutalButton";

const DESKTOP_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 768px)";
const STANDALONE_QUERY = "(display-mode: standalone)";
const DISMISS_KEY = "kantiarta:desktop-gate-dismissed";

function detectDesktopBrowser(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const isCapacitorNative = Boolean(
    (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
  );
  if (isCapacitorNative) {
    return false;
  }

  if (typeof window.matchMedia !== "function") {
    return false;
  }

  if (window.matchMedia(STANDALONE_QUERY).matches) {
    return false;
  }

  return window.matchMedia(DESKTOP_QUERY).matches;
}

function readDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function DesktopGate({ children }: { children: ReactNode }) {
  const [isDesktop, setIsDesktop] = useState(() => detectDesktopBrowser());
  const [dismissed, setDismissed] = useState(() => readDismissed());
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const desktopMedia = window.matchMedia(DESKTOP_QUERY);
    const standaloneMedia = window.matchMedia(STANDALONE_QUERY);
    const handleMediaChange = () => {
      setIsDesktop(detectDesktopBrowser());
    };

    desktopMedia.addEventListener("change", handleMediaChange);
    standaloneMedia.addEventListener("change", handleMediaChange);

    return () => {
      desktopMedia.removeEventListener("change", handleMediaChange);
      standaloneMedia.removeEventListener("change", handleMediaChange);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isDesktop || dismissed) {
    return <>{children}</>;
  }

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleCopyLink = async () => {
    if (!currentUrl || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      toast.error("Gagal menyalin link. Salin URL langsung dari address bar.");
      return;
    }

    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
      toast.success("Link disalin! Buka di browser HP kamu.");
    } catch {
      toast.error("Gagal menyalin link. Salin URL langsung dari address bar.");
    }
  };

  const handleContinueDesktop = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted browser contexts
    }
    setDismissed(true);
  };

  return (
    <div className="min-h-dvh w-full bg-surface-backdrop px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-[360px] rounded-[8px] border-2 border-ink-primary bg-surface-card p-6 shadow-brutal-lg flex flex-col items-center text-center gap-4">
        <img src="/logo.png" alt="Kanti Arta" className="h-11 w-11" />

        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-lg font-bold text-ink-primary">
            Buka di HP biar lebih nyaman
          </h1>
          <p className="text-sm font-medium text-ink-muted">
            Kanti Arta dibuat khusus untuk tampilan mobile &amp; PWA.
          </p>
        </div>

        <BrutalButton type="button" variant="primary" size="md" fullWidth onClick={handleCopyLink}>
          {copied ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{copied ? "Link Tersalin!" : "Salin Link"}</span>
        </BrutalButton>

        <button
          type="button"
          onClick={handleContinueDesktop}
          className="text-xs font-bold text-ink-muted hover:text-ink-primary underline underline-offset-4 transition-colors cursor-pointer"
        >
          Lanjutkan di desktop
        </button>
      </div>
    </div>
  );
}
