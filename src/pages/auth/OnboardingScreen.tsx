import { useOnboardingForm } from "@/hooks/useOnboardingForm";
import { OnboardingHeader, OnboardingForm } from "@/components/organisms";

export function OnboardingScreen() {
  const form = useOnboardingForm();

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas overflow-y-auto">
      {/* Hero Block */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Brand Logo & Feature Pills */}
        <OnboardingHeader />

        {/* Divider */}
        <div className="w-full max-w-sm border-t-[1.5px] border-divider mb-6" />

        {/* Local Setup Form */}
        <OnboardingForm
          name={form.name}
          onChangeName={(val) => {
            form.setName(val);
            if (form.error) form.setError("");
          }}
          onKeyDown={form.handleKeyDown}
          onSubmit={form.handleSave}
          isLoading={form.isLoading}
          error={form.error}
        />
      </div>

      {/* Bottom decoration stripe */}
      <div className="flex h-2 border-t-[1.5px] border-ink-primary">
        <div className="flex-[7] bg-brand-lime" />
        <div className="flex-[3] bg-ink-primary" />
      </div>
    </div>
  );
}
