import { useEffect, useRef, useState } from "react";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { Camera, X, RefreshCw, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getAiConfig, scanReceiptWithBackend } from "@/lib/aiConfig";

// Kompres canvas image source (frame video / img) ke JPEG terkompresi
function compressImageSource(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  maxDimension = 1280,
  quality = 0.7
): string {
  // ponytail: kalkulasi rasio aspek proporsional; naikkan maxDimension jika teks nota mikro buram
  let width = sourceWidth;
  let height = sourceHeight;

  if (width > maxDimension || height > maxDimension) {
    if (width > height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Gagal menginisialisasi context canvas.");

  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

// Baca file gambar dari galeri lalu kompres ke base64 JPEG
function compressImageFile(file: File): Promise<string> {
  // ponytail: pembacaan gambar native web; gunakan createImageBitmap jika memindahkan ke web worker
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const compressed = compressImageSource(img, img.naturalWidth, img.naturalHeight);
          resolve(compressed);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Gagal membaca file gambar."));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Gagal membuka file."));
    reader.readAsDataURL(file);
  });
}

interface ScannerOverlayProps {
  onClose: () => void;
  onResult: (data: any) => void;
  localCategories: string;
}

export function ScannerOverlay({ onClose, onResult, localCategories }: ScannerOverlayProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasError, setHasError] = useState(false);

  // ── Start Camera ──
  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Camera access error:", err);
        setHasError(true);
        toast.error("Gagal mengakses kamera. Pastikan izin diberikan.");
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Eksekusi pemindaian gambar terkompresi ke backend AI
  async function processScan(base64Image: string) {
    const aiConfig = getAiConfig();
    if (!aiConfig.enabled || !aiConfig.apiKey.trim()) {
      toast.error("Fitur scanner dinonaktifkan. Aktifkan dan isi API Key di Pengaturan.");
      return;
    }

    setIsProcessing(true);

    try {
      const today = new Date().toISOString().split("T")[0];
      const result = await scanReceiptWithBackend({
        image: base64Image,
        categories: localCategories,
        date: today,
      });

      if (result.success && result.data) {
        onResult(result.data);
        toast.success("Nota berhasil dipindai!");
      } else {
        throw new Error(result.error || "Gagal menganalisis nota.");
      }
    } catch (err) {
      console.error("Scanning error:", err);
      const errorMessage = err instanceof Error ? err.message : "Gagal menganalisis nota. Coba lagi.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
      setIsCapturing(false);
    }
  }

  // Tangani penangkapan frame video kamera
  async function handleCapture() {
    if (!stream || !videoRef.current || isProcessing) return;

    setIsCapturing(true);
    setTimeout(() => setIsCapturing(false), 150);

    try {
      const video = videoRef.current;
      const base64Image = compressImageSource(
        video,
        video.videoWidth || 1280,
        video.videoHeight || 720
      );
      await processScan(base64Image);
    } catch (err) {
      console.error("Capture compression error:", err);
      toast.error("Gagal memproses gambar kamera.");
      setIsCapturing(false);
    }
  }

  // Tangani upload gambar nota dari berkas galeri
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const compressedImage = await compressImageFile(file);
      await processScan(compressedImage);
    } catch (err) {
      console.error("Upload compression error:", err);
      toast.error("Gagal mengompres gambar yang diunggah.");
      setIsProcessing(false);
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="fixed inset-0 z-[90] mx-auto w-full max-w-[430px] bg-surface-hero text-surface-card flex flex-col overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* ── Top Bar ── */}
      <div className="flex items-center justify-between px-4 pt-[calc(var(--safe-top)+12px)] pb-3 z-10 bg-surface-hero border-b border-surface-hero-pine">
        <span className="font-display text-[18px] font-bold tracking-tight text-surface-card">
          Pindai nota struk
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup scanner"
          className="h-9 w-9 rounded-[8px] flex items-center justify-center border border-surface-card/40 bg-surface-hero-pine text-surface-card cursor-pointer active:scale-95 transition-transform"
        >
          <X size={18} strokeWidth={2.25} />
        </button>
      </div>

      {/* ── Camera Viewfinder ── */}
      <div className="relative flex-1 flex items-center justify-center bg-surface-hero overflow-hidden">
        {hasError ? (
          <div className="mx-6 w-full max-w-[300px] rounded-[8px] border-[1.5px] border-surface-hero-pine bg-surface-hero-facet p-6 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-[8px] border border-surface-card/30 bg-sem-expense text-surface-card mb-4">
              <Camera size={24} strokeWidth={2.25} />
            </div>
            <p className="text-sm font-bold text-surface-card">
              Kamera tidak tersedia
            </p>
            <p className="mt-1.5 text-xs font-medium text-ink-on-dark-muted leading-relaxed">
              Pastikan izin kamera aktif, atau unggah foto nota langsung dari galeri.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <BrutalButton
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon size={15} strokeWidth={2.25} />
                Unggah dari galeri
              </BrutalButton>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full rounded-[8px] border border-surface-card/40 bg-surface-hero-pine px-3 py-2 text-xs font-semibold text-surface-card cursor-pointer active:scale-[0.98] transition-transform"
              >
                Coba lagi
              </button>
            </div>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* Guide Frame with Volt Lime L-corner Reticle Brackets */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-10">
              <div className="w-full aspect-[3/4] rounded-[8px] border border-brand-lime/75 relative">
                <div className="absolute -top-2.5 -left-2.5 w-6 h-6 border-t-[3px] border-l-[3px] border-brand-lime rounded-tl-[4px]" />
                <div className="absolute -top-2.5 -right-2.5 w-6 h-6 border-t-[3px] border-r-[3px] border-brand-lime rounded-tr-[4px]" />
                <div className="absolute -bottom-2.5 -left-2.5 w-6 h-6 border-b-[3px] border-l-[3px] border-brand-lime rounded-bl-[4px]" />
                <div className="absolute -bottom-2.5 -right-2.5 w-6 h-6 border-b-[3px] border-r-[3px] border-brand-lime rounded-br-[4px]" />
              </div>
            </div>

            {/* Flash Effect Overlay */}
            <div
              className={cn(
                "absolute inset-0 bg-surface-card transition-opacity duration-150 pointer-events-none",
                isCapturing ? "opacity-90" : "opacity-0"
              )}
            />

            {/* Processing Overlay (Solid Deep Forest - No Video Bleeding) */}
            {isProcessing && (
              <div className="absolute inset-0 bg-surface-hero flex flex-col items-center justify-center z-20 px-6">
                <div className="rounded-[8px] border-[1.5px] border-surface-hero-pine bg-surface-hero-facet px-8 py-6 flex flex-col items-center gap-3">
                  <RefreshCw size={36} className="text-brand-lime animate-spin" strokeWidth={2.25} />
                  <p className="text-sm font-bold text-surface-card">
                    Menganalisis nota...
                  </p>
                  <p className="text-[11px] font-medium text-ink-on-dark-muted text-center">
                    Membaca nominal dan rincian barang
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Bottom Bar ── */}
      <div className="px-6 py-5 pb-[calc(var(--safe-bottom)+20px)] bg-surface-hero border-t border-surface-hero-pine flex flex-col items-center gap-4">
        <p className="text-ink-on-dark-muted text-xs font-medium text-center">
          Posisikan nota di dalam bingkai atau unggah foto
        </p>

        <div className="flex items-center gap-7">
          {/* Flat Gallery Upload Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            aria-label="Unggah dari galeri"
            className="h-12 w-12 rounded-[8px] border-[1.5px] border-surface-card/40 bg-surface-hero-pine flex items-center justify-center text-surface-card cursor-pointer active:scale-95 transition-transform disabled:opacity-50"
          >
            <ImageIcon size={20} strokeWidth={2.25} />
          </button>

          {/* Tactile Volt Lime Shutter CTA */}
          <button
            type="button"
            onClick={handleCapture}
            disabled={isProcessing || hasError}
            aria-label="Ambil foto nota"
            className="h-[72px] w-[72px] rounded-full border-2 border-surface-card bg-surface-hero p-1 flex items-center justify-center cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
          >
            <div className="w-full h-full rounded-full bg-brand-lime border-[1.5px] border-ink-primary flex items-center justify-center text-ink-primary shadow-brutal-sm">
              <Camera size={26} strokeWidth={2.25} />
            </div>
          </button>

          {/* Symmetric Spacer */}
          <div className="w-12" />
        </div>
      </div>
    </div>
  );
}
