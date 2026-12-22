import { useOnboardingForm } from "@/hooks/useOnboardingForm";
import { OnboardingHeader, OnboardingForm } from "@/components/organisms";

export function OnboardingScreen() {
  const form = useOnboardingForm();

  return (
    <div className="flex h-dvh flex-col overflow-y-auto bg-surface-canvas">
      <main className="flex flex-1 flex-col justify-center px-5 pt-[calc(var(--safe-top)+24px)] pb-[calc(var(--safe-bottom)+24px)]">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-5">
          <OnboardingHeader />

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
      </main>

      {/* Geometric 70/30 bottom accent bar */}
      <div className="flex h-1.5 w-full shrink-0 border-t border-ink-primary" aria-hidden="true">
        <div className="w-[70%] bg-ink-primary" />
        <div className="w-[30%] bg-brand-lime" />
      </div>
    </div>
  );
}
