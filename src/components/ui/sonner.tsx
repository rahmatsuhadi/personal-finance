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
            "group toast bg-surface-card text-ink-primary border-[1.5px] border-ink-primary shadow-brutal-md rounded-[8px] text-sm font-medium p-3.5 flex items-center gap-3 w-[calc(100vw-32px)] max-w-[398px] mx-auto",
          title: "font-display font-bold text-sm leading-snug text-[#111111]",
          description: "font-sans font-medium text-xs leading-relaxed text-[#111111]/85",
          actionButton:
            "font-sans font-bold border-[1.5px] text-xs h-8 px-3 bg-brand-lime text-ink-primary border-ink-primary rounded-[6px] shrink-0 tactile-sm cursor-pointer",
          cancelButton:
            "font-sans font-bold border-[1.5px] text-xs h-8 px-3 bg-surface-card text-ink-primary border-ink-primary rounded-[6px] shrink-0 tactile-sm cursor-pointer",
          success:
            "data-[type=success]:bg-[#E6F7EE] data-[type=success]:text-[#111111] data-[type=success]:[&_[data-icon]]:text-[#0D7A4B]",
          error:
            "data-[type=error]:bg-[#FDECEC] data-[type=error]:text-[#111111] data-[type=error]:[&_[data-icon]]:text-[#C92A2A]",
          info:
            "data-[type=info]:bg-[#EFF6FF] data-[type=info]:text-[#111111] data-[type=info]:[&_[data-icon]]:text-[#1D4ED8]",
          warning:
            "data-[type=warning]:bg-[#FFF4CC] data-[type=warning]:text-[#111111] data-[type=warning]:[&_[data-icon]]:text-[#9A6700]",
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
