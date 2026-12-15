import React from "react";
import { cn } from "@/lib/utils";

export interface MainPageTemplateProps {
  title?: string;
  headerSubtitle?: string;
  headerIcon?: React.ReactNode;
  headerActions?: React.ReactNode;
  /** @deprecated Unified white header is enforced; this prop is ignored. */
  headerBg?: string;
  headerContent?: React.ReactNode;
  topSection?: React.ReactNode;
  children: React.ReactNode;
  bottomPadding?: "standard" | "large" | "none";
}

export function MainPageTemplate({
  title,
  headerSubtitle,
  headerIcon,
  headerActions,
  headerContent,
  topSection,
  children,
  bottomPadding = "standard",
}: MainPageTemplateProps) {
  return (
    <div
      className={cn(
        "flex flex-col min-h-full bg-surface-canvas",
        bottomPadding === "standard" && "pb-20",
        bottomPadding === "large" && "pb-24"
      )}
      style={{ paddingTop: "var(--safe-top)" }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="border-b-[1.5px] border-ink-primary bg-surface-card px-4 py-3.5 text-ink-primary">
        {headerContent ? (
          headerContent
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col">
              {headerSubtitle && (
                <p className="text-[11px] font-semibold text-ink-muted leading-tight mb-0.5">
                  {headerSubtitle}
                </p>
              )}
              <div className="flex items-center gap-2.5 min-w-0">
                {headerIcon && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-primary bg-surface-subtle shadow-brutal-sm">
                    {headerIcon}
                  </div>
                )}
                <h1 className="font-display text-lg font-bold text-ink-primary tracking-tight leading-tight">
                  {title}
                </h1>
              </div>
            </div>
            {headerActions && (
              <div className="flex shrink-0 items-center gap-2">
                {headerActions}
              </div>
            )}
          </div>
        )}
      </div>

      {topSection && (
        <div className="w-full">
          {topSection}
        </div>
      )}

      {children}
    </div>
  );
}
