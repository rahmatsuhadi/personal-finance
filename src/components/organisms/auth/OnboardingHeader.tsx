import { BrandLogo } from "@/components/atoms/BrandLogo";

export function OnboardingHeader() {
  return (
    <div className="flex w-full flex-col gap-3">
      {/* Deep Forest Hero Anchor Card */}
      <section className="relative overflow-hidden rounded-[8px] border-2 border-ink-primary bg-surface-hero p-5 shadow-brutal-lg">
        {/* Subtle Bauhaus geometric facets */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 160"
          fill="none"
          className="pointer-events-none absolute top-0 right-0 h-full w-32 opacity-95"
          preserveAspectRatio="xMaxYMin slice"
        >
          <rect x="40" y="0" width="100" height="72" fill="#233C31" />
          <rect x="76" y="72" width="64" height="52" fill="#246B50" />
        </svg>

        <div className="relative z-10 flex flex-col items-start gap-3">
          <BrandLogo
            size="lg"
            className="rounded-[8px] border border-surface-card/75"
          />

          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-surface-card">
              Kanti Arta
            </h1>
            <p className="max-w-[26ch] text-[13px] font-medium leading-relaxed text-ink-on-dark-muted">
              Catatan keuangan pribadi yang tenang, cepat, dan sepenuhnya lokal.
            </p>
          </div>
        </div>
      </section>

      {/* Unified 3-col Swiss Spec Strip */}
      <div className="grid grid-cols-3 divide-x divide-divider overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card">
        <div className="min-w-0 px-2 py-2.5">
          <p className="text-[12px] font-bold leading-tight text-ink-primary">
            Multi dompet
          </p>
          <p className="mt-0.5 text-[11px] font-medium leading-tight text-ink-muted">
            Terpadu
          </p>
        </div>
        <div className="min-w-0 px-2 py-2.5">
          <p className="text-[12px] font-bold leading-tight text-ink-primary">
            Analisis siklus
          </p>
          <p className="mt-0.5 text-[11px] font-medium leading-tight text-ink-muted">
            Terukur
          </p>
        </div>
        <div className="min-w-0 px-2 py-2.5">
          <p className="text-[12px] font-bold leading-tight text-ink-primary">
            100% lokal
          </p>
          <p className="mt-0.5 text-[11px] font-medium leading-tight text-ink-muted">
            Offline-first
          </p>
        </div>
      </div>
    </div>
  );
}
