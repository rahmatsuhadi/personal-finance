import React from "react";
import { AppHeader } from "@/components/atoms/AppHeader";

export interface FormPageTemplateProps {
  title: string;
  onBack?: () => void;
  headerAction?: React.ReactNode;
  /** @deprecated Unified white header is enforced; this prop is ignored. */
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
    <div className="flex flex-col min-h-full bg-surface-canvas">
      <AppHeader
        title={title}
        onBack={onBack}
        action={headerAction}
      />
      <div className="flex-1 flex flex-col">
        {children}
      </div>
      {footer && (
        <div className="sticky bottom-0 bg-surface-card border-t-[1.5px] border-ink-primary p-4 pb-[calc(var(--safe-bottom)+16px)]">
          {footer}
        </div>
      )}
    </div>
  );
}
