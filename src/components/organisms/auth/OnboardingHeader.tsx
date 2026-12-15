import { Wallet, TrendingUp, ShieldCheck } from "lucide-react";
import { FeaturePill } from "@/components/atoms";

export function OnboardingHeader() {
  return (
    <div className="mb-10 flex flex-col items-center gap-3">
      {/* App Logo / Brand Mark */}
      <img src="/logo.png" alt="Kanti Arta Logo" className="h-20 w-auto" />
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-ink-primary leading-none">
          Kanti Arta
        </h1>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted mt-1.5">
          Pelacak Keuangan Pribadi
        </p>
      </div>

      {/* Feature Pills */}
      <div className="flex flex-wrap justify-center gap-2 mt-6">
        <FeaturePill icon={Wallet} label="Multi Dompet" color="bg-[#E5F7FC]" />
        <FeaturePill icon={TrendingUp} label="Statistik" color="bg-sem-warning-surface" />
        <FeaturePill icon={ShieldCheck} label="Data Lokal" color="bg-brand-lime" />
      </div>
    </div>
  );
}
