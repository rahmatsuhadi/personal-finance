import React from "react";
import { AppHeader } from "@/components/atoms/AppHeader";

export interface FormPageTemplateProps {
  title: string;
  onBack?: () => void;
  headerAction?: React.ReactNode;
  /** @deprecated Unified canvas header is enforced; this prop is ignored. */
  headerBg?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function FormPageTemplate({
  title,
  onBack,
  headerAction,
  children,
  footer,
}: FormPageTemplateProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden bg-surface-canvas">
      <AppHeader title={title} onBack={onBack} action={headerAction} />
      <div className="flex-1 overflow-y-auto flex flex-col">
        {children}
      </div>
      {footer && (
        <div className="shrink-0 bg-surface-card border-t-[1.5px] border-ink-primary px-4 pt-3 pb-[calc(var(--safe-bottom)+14px)]">
          {footer}
        </div>
      )}
    </div>
  );
}
