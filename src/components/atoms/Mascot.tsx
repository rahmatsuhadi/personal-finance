import { cn } from "@/lib/utils";

interface MascotProps {
  /** Animation mode when Luna is processing */
  isThinking?: boolean;
  /** Mascot size */
  size?: "sm" | "md" | "lg";
  /** Show status indicator dot */
  showStatus?: boolean;
  className?: string;
}

/**
 * Geometric Swiss Ink + Volt Lime Luna avatar mark.
 */
export function Mascot({
  isThinking = false,
  size = "md",
  showStatus = true,
  className,
}: MascotProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  const eyeClasses = {
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-2.5 h-2.5",
  };

  const eyeGapClasses = {
    sm: "gap-1.5 mb-1",
    md: "gap-2 mb-1.5",
    lg: "gap-2.5 mb-2",
  };

  return (
    <div className={cn("relative shrink-0 select-none", className)}>
      <div
        className={cn(
          sizeClasses[size],
          "flex flex-col items-center justify-center rounded-[8px] border-[1.5px] border-ink-primary bg-ink-primary",
          isThinking && "animate-mascot-bob"
        )}
      >
        <div className={cn("flex items-center", eyeGapClasses[size])}>
          <div
            className={cn(
              eyeClasses[size],
              "bg-brand-lime origin-center rounded-none",
              isThinking ? "animate-mascot-look" : "animate-mascot-blink"
            )}
          />
          <div
            className={cn(
              eyeClasses[size],
              "bg-brand-lime origin-center rounded-none",
              isThinking ? "animate-mascot-look" : "animate-mascot-blink"
            )}
          />
        </div>

        <div
          className={cn(
            "bg-brand-lime rounded-none transition-all duration-200",
            isThinking
              ? size === "sm"
                ? "w-1 h-1"
                : "w-1.5 h-1.5"
              : size === "sm"
              ? "w-2.5 h-[2px]"
              : size === "lg"
              ? "w-3.5 h-[2px]"
              : "w-3 h-[2px]"
          )}
        />
      </div>

      {showStatus && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-ink-primary",
            isThinking ? "bg-[#C88A2E] animate-pulse" : "bg-brand-lime"
          )}
          title={isThinking ? "Sedang berpikir" : "Siap"}
        />
      )}
    </div>
  );
}

export default Mascot;
