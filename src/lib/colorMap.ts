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
 * `Category.colorClass` values. Avoids dynamic class interpolation
 * so Tailwind's static scanner keeps all utility classes.
 * All 10 stored keys remain intact for IndexedDB and JSON backup compatibility.
 */
export const COLOR_MAP: Record<BrutalColorKey, ColorToken> = {
  "brutal-lime": {
    key: "brutal-lime",
    label: "Lime",
    surfaceClass: "bg-[#ECF3CC]",
    inkClass: "text-[#3D4B0C]",
    swatchClass: "bg-[#B6D83C]",
    accentHex: "#B6D83C",
  },
  "brutal-emerald": {
    key: "brutal-emerald",
    label: "Hijau",
    surfaceClass: "bg-[#E2EFE9]",
    inkClass: "text-[#1A523C]",
    swatchClass: "bg-[#246B50]",
    accentHex: "#246B50",
  },
  "brutal-cyan": {
    key: "brutal-cyan",
    label: "Biru Abu",
    surfaceClass: "bg-[#E6ECEF]",
    inkClass: "text-[#2F3E4B]",
    swatchClass: "bg-[#475A6B]",
    accentHex: "#475A6B",
  },
  "brutal-blue": {
    key: "brutal-blue",
    label: "Biru",
    surfaceClass: "bg-[#E7EDF9]",
    inkClass: "text-[#24418F]",
    swatchClass: "bg-[#3559B7]",
    accentHex: "#3559B7",
  },
  "brutal-purple": {
    key: "brutal-purple",
    label: "Zaitun",
    surfaceClass: "bg-[#EAEEDF]",
    inkClass: "text-[#3C462C]",
    swatchClass: "bg-[#5E6B47]",
    accentHex: "#5E6B47",
  },
  "brutal-pink": {
    key: "brutal-pink",
    label: "Pasir",
    surfaceClass: "bg-[#F4EEE0]",
    inkClass: "text-[#5C4E30]",
    swatchClass: "bg-[#E5D8B8]",
    accentHex: "#E5D8B8",
  },
  "brutal-orange": {
    key: "brutal-orange",
    label: "Oker",
    surfaceClass: "bg-[#F6ECDC]",
    inkClass: "text-[#7A5114]",
    swatchClass: "bg-[#C88A2E]",
    accentHex: "#C88A2E",
  },
  "brutal-yellow": {
    key: "brutal-yellow",
    label: "Hutan",
    surfaceClass: "bg-[#E4EAE7]",
    inkClass: "text-[#1B2B24]",
    swatchClass: "bg-[#1B2B24]",
    accentHex: "#1B2B24",
  },
  "brutal-rose": {
    key: "brutal-rose",
    label: "Merah Bata",
    surfaceClass: "bg-[#F7E7E5]",
    inkClass: "text-[#94362F]",
    swatchClass: "bg-[#B94B43]",
    accentHex: "#B94B43",
  },
  "brutal-black": {
    key: "brutal-black",
    label: "Tinta",
    surfaceClass: "bg-[#E8E6DE]",
    inkClass: "text-[#20211E]",
    swatchClass: "bg-[#20211E]",
    accentHex: "#20211E",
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
