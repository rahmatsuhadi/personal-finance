import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  size?: "sm" | "md" | "lg" | number;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_PX: Record<"sm" | "md" | "lg", number> = {
  sm: 28,
  md: 36,
  lg: 48,
};

/**
 * Geometric Swiss monogram "K" mark for Kanti Arta.
 */
export function BrandLogo({
  size = "md",
  showWordmark = false,
  className,
}: BrandLogoProps) {
  const px = typeof size === "number" ? size : SIZE_PX[size];

  const mark = (
    <svg
      width={px}
      height={px}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Kanti Arta"
      className={cn("shrink-0 select-none", !showWordmark && className)}
    >
      <rect width="36" height="36" rx="8" fill="#20211E" />
      <rect x="9" y="8" width="5" height="20" fill="#F8F7F1" />
      <polygon points="14,18 22,8 27,8 19,18" fill="#B6D83C" />
      <polygon points="15,17 20,17 27,28 21.5,28" fill="#246B50" />
    </svg>
  );

  if (!showWordmark) {
    return mark;
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5 shrink-0 select-none", className)}>
      {mark}
      <span className="font-display text-[18px] font-bold tracking-tight text-ink-primary leading-none">
        Kanti Arta
      </span>
    </span>
  );
}
