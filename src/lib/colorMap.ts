export type BrutalColorKey =
  | "brutal-lime"
  | "brutal-emerald"
  | "brutal-cyan"
  | "brutal-blue"
  | "brutal-purple"
  | "brutal-pink"
  | "brutal-orange"
  | "brutal-yellow"
  | "brutal-rose"
  | "brutal-black";

export interface ColorToken {
  key: BrutalColorKey;
  label: string;
  surfaceClass: string;
  inkClass: string;
  swatchClass: string;
  accentHex: string;
}

/**
 * Static Tailwind v4 class mapping for Dexie `Wallet.colorClass` and
 * `Category.colorClass` values. Avoids dynamic `bg-${colorClass}` interpolation
 * so Tailwind's static scanner keeps all utility classes.
 */
export const COLOR_MAP: Record<BrutalColorKey, ColorToken> = {
  "brutal-lime": {
    key: "brutal-lime",
    label: "Lime",
    surfaceClass: "bg-[#EFFAC4]",
    inkClass: "text-[#3B5200]",
    swatchClass: "bg-[#C6F135]",
    accentHex: "#C6F135",
  },
  "brutal-emerald": {
    key: "brutal-emerald",
    label: "Hijau",
    surfaceClass: "bg-[#E6F7EE]",
    inkClass: "text-[#0D7A4B]",
    swatchClass: "bg-[#0D7A4B]",
    accentHex: "#0D7A4B",
  },
  "brutal-cyan": {
    key: "brutal-cyan",
    label: "Biru Langit",
    surfaceClass: "bg-[#E5F7FC]",
    inkClass: "text-[#0C5E78]",
    swatchClass: "bg-[#0EA5E9]",
    accentHex: "#0EA5E9",
  },
  "brutal-blue": {
    key: "brutal-blue",
    label: "Biru",
    surfaceClass: "bg-[#EFF6FF]",
    inkClass: "text-[#1D4ED8]",
    swatchClass: "bg-[#1D4ED8]",
    accentHex: "#1D4ED8",
  },
  "brutal-purple": {
    key: "brutal-purple",
    label: "Ungu",
    surfaceClass: "bg-[#F3E8FF]",
    inkClass: "text-[#6D28D9]",
    swatchClass: "bg-[#6D28D9]",
    accentHex: "#6D28D9",
  },
  "brutal-pink": {
    key: "brutal-pink",
    label: "Pink",
    surfaceClass: "bg-[#FCE8F3]",
    inkClass: "text-[#9D174D]",
    swatchClass: "bg-[#DB2777]",
    accentHex: "#DB2777",
  },
  "brutal-orange": {
    key: "brutal-orange",
    label: "Oranye",
    surfaceClass: "bg-[#FFF1E5]",
    inkClass: "text-[#9A3412]",
    swatchClass: "bg-[#EA580C]",
    accentHex: "#EA580C",
  },
  "brutal-yellow": {
    key: "brutal-yellow",
    label: "Kuning",
    surfaceClass: "bg-[#FFF4CC]",
    inkClass: "text-[#825400]",
    swatchClass: "bg-[#D97706]",
    accentHex: "#D97706",
  },
  "brutal-rose": {
    key: "brutal-rose",
    label: "Merah",
    surfaceClass: "bg-[#FDECEC]",
    inkClass: "text-[#C92A2A]",
    swatchClass: "bg-[#C92A2A]",
    accentHex: "#C92A2A",
  },
  "brutal-black": {
    key: "brutal-black",
    label: "Hitam",
    surfaceClass: "bg-[#EFECE3]",
    inkClass: "text-[#111111]",
    swatchClass: "bg-[#111111]",
    accentHex: "#111111",
  },
};

export const COLOR_OPTIONS: ColorToken[] = Object.values(COLOR_MAP);

/**
 * Resolves a stored Dexie `colorClass` key into static WCAG-AA surface, ink,
 * swatch, and chart accent tokens, falling back safely to `"brutal-yellow"`.
 */
export function getColorToken(colorClass?: string): ColorToken {
  if (colorClass && Object.prototype.hasOwnProperty.call(COLOR_MAP, colorClass)) {
    return COLOR_MAP[colorClass as BrutalColorKey];
  }
  return COLOR_MAP["brutal-yellow"];
}
