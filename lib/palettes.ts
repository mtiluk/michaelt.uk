export type PaletteName = "ember" | "frost" | "acka" | "moss" | "plum";

type Palette = {
  label: string;
  background: string;
  /** Body text. Each alpha is set so it reads at about 5.6:1 on its background. */
  foreground: string;
  textHighlight: string;
  highlight: string;
};

export const PALETTE_STORAGE_KEY = "palette";
export const DEFAULT_PALETTE: PaletteName = "ember";

export const PALETTES: Record<PaletteName, Palette> = {
  ember: {
    label: "Ember",
    background: "#0c0504",
    foreground: "#d1c5adab",
    textHighlight: "#d1c5ad",
    highlight: "#ff003c",
  },
  frost: {
    label: "Frost",
    background: "#05080c",
    foreground: "#adc2d9b1",
    textHighlight: "#c6d8e8",
    highlight: "#3ba9ff",
  },
  acka: {
    label: "Acka",
    background: "#0e0307",
    foreground: "#e4a2bcbc",
    textHighlight: "#f0bed2",
    highlight: "#ff3ba4",
  },
  moss: {
    label: "Moss",
    background: "#050a06",
    foreground: "#b6cdb1ab",
    textHighlight: "#cde0c6",
    highlight: "#57d97f",
  },
  plum: {
    label: "Plum",
    background: "#0a0510",
    foreground: "#cbbcd9af",
    textHighlight: "#ddd0e6",
    highlight: "#c857ff",
  },
};

export const PALETTE_ORDER = Object.keys(PALETTES) as PaletteName[];

export function paletteVars(palette: Palette): Record<string, string> {
  return {
    "--background": palette.background,
    "--foreground": palette.foreground,
    "--text-highlight": palette.textHighlight,
    "--highlight": palette.highlight,
  };
}

export function isPaletteName(value: unknown): value is PaletteName {
  return typeof value === "string" && value in PALETTES;
}
