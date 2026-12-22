import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ style, toastOptions, ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      style={
        {
          fontFamily: "inherit",
          overflowWrap: "anywhere",
          "--width": "min(calc(100vw - 32px), 398px)",
          ...style,
        } as CSSProperties
      }
      toastOptions={{
        unstyled: true,
        ...toastOptions,
        classNames: {
          toast:
            "group toast bg-surface-card text-ink-primary border-[1.5px] border-ink-primary border-l-4 shadow-brutal-md rounded-[8px] text-sm font-medium px-3.5 py-3 flex items-center gap-3 w-[calc(100vw-32px)] max-w-[398px] mx-auto",
          title: "font-display font-bold text-[13px] leading-snug text-ink-primary",
          description: "font-sans font-medium text-xs leading-relaxed text-ink-muted",
          actionButton:
            "font-sans font-bold border border-ink-primary text-xs h-8 px-3 bg-brand-lime text-ink-primary rounded-[6px] shrink-0 tactile-sm cursor-pointer",
          cancelButton:
            "font-sans font-bold border border-ink-primary text-xs h-8 px-3 bg-surface-card text-ink-primary rounded-[6px] shrink-0 tactile-flat cursor-pointer",
          success:
            "data-[type=success]:border-l-sem-income data-[type=success]:[&_[data-icon]]:text-sem-income",
          error:
            "data-[type=error]:border-l-sem-expense data-[type=error]:[&_[data-icon]]:text-sem-expense",
          info:
            "data-[type=info]:border-l-sem-transfer data-[type=info]:[&_[data-icon]]:text-sem-transfer",
          warning:
            "data-[type=warning]:border-l-brand-lime data-[type=warning]:[&_[data-icon]]:text-sem-warning",
          loading:
            "[&[data-sonner-toast]_[data-icon]]:flex [&[data-sonner-toast]_[data-icon]]:size-4 [&[data-sonner-toast]_[data-icon]]:relative [&[data-sonner-toast]_[data-icon]]:justify-start [&[data-sonner-toast]_[data-icon]]:items-center [&[data-sonner-toast]_[data-icon]]:shrink-0",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
