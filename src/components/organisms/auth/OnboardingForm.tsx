import { ArrowRight } from "lucide-react";
import { BrutalInput, BrutalButton } from "@/components/atoms";

export interface OnboardingFormProps {
  name: string;
  onChangeName: (val: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error: string;
}

export function OnboardingForm({
  name,
  onChangeName,
  onKeyDown,
  onSubmit,
  isLoading,
  error,
}: OnboardingFormProps) {
  return (
    <div className="flex w-full flex-col gap-3.5">
      <div className="flex flex-col gap-4 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-4">
        <div>
          <h2 className="font-display text-[18px] font-bold leading-tight text-ink-primary">
            Siapa nama panggilanmu?
          </h2>
          <p className="mt-1 text-[12px] font-medium leading-relaxed text-ink-muted">
            Langsung pakai tanpa daftar akun atau cloud.
          </p>
        </div>

        <BrutalInput
          id="onboarding-name"
          label="Nama panggilan"
          placeholder="cth. Budi, Sari, Rahmat"
          value={name}
          onChange={(e) => onChangeName(e.target.value)}
          onKeyDown={onKeyDown}
          error={error}
          autoFocus
          maxLength={30}
        />

        <BrutalButton
          id="onboarding-submit"
          variant="primary"
          size="lg"
          fullWidth
          onClick={onSubmit}
          disabled={isLoading}
        >
          <span>{isLoading ? "Menyimpan..." : "Mulai catat keuangan"}</span>
          {!isLoading && <ArrowRight size={16} strokeWidth={2.5} />}
        </BrutalButton>
      </div>

      <p className="px-2 text-center text-[11px] font-medium leading-relaxed text-ink-muted">
        Data tersimpan lokal di perangkatmu.
      </p>
    </div>
  );
}
