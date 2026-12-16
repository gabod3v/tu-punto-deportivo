export const DARK_BASE_HEX = "#080808";
export const MIN_DARK_CONTRAST = 4.5;

export interface AccentPreset {
  id: string;
  name: string;
  hex: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { id: "blanco-editorial", name: "Blanco Editorial", hex: "#FFFFFF" },
  { id: "volt-atletico", name: "Volt Atlético", hex: "#C6FF00" },
  { id: "rojo-racing", name: "Rojo Racing", hex: "#FF3B5C" },
  { id: "azul-electrico", name: "Azul Eléctrico", hex: "#38BDF8" },
  { id: "esmeralda-pro", name: "Esmeralda Pro", hex: "#10B981" },
  { id: "ambar-oro", name: "Ámbar Oro", hex: "#F59E0B" },
] as const;

export interface AccentTokens {
  accent: string;
  accentFg: "#080808" | "#FFFFFF";
  accentHover: string;
  contrastOnDark: number;
}

const HEX_6_REGEX = /^#([0-9A-Fa-f]{6})$/;

export function parseHexRgb(hex: string): [number, number, number] | null {
  const match = HEX_6_REGEX.exec(hex.trim());
  if (!match) return null;
  const raw = match[1];
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  return [r, g, b];
}

function srgbChannelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number | null {
  const rgb = parseHexRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb;
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  if (lumA === null || lumB === null) return 0;
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastWithDarkBase(hex: string): number {
  const ratio = getContrastRatio(hex, DARK_BASE_HEX);
  return Math.round(ratio * 100) / 100;
}

function mixHex(
  rgbA: [number, number, number],
  rgbB: [number, number, number],
  weightB: number
): string {
  const clampByte = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)));
  const r = clampByte(rgbA[0] * (1 - weightB) + rgbB[0] * weightB);
  const g = clampByte(rgbA[1] * (1 - weightB) + rgbB[1] * weightB);
  const b = clampByte(rgbA[2] * (1 - weightB) + rgbB[2] * weightB);
  return `#${[r, g, b]
    .map((c) => c.toString(16).padStart(2, "0").toUpperCase())
    .join("")}`;
}

export function resolveAccentTokens(hex: string): AccentTokens {
  const parsed = parseHexRgb(hex);
  const normalized = parsed ? hex.trim().toUpperCase() : "#FFFFFF";
  const rgb = parsed ?? [255, 255, 255];

  const contrastWithDark = getContrastRatio(normalized, DARK_BASE_HEX);
  const contrastWithLight = getContrastRatio(normalized, "#FFFFFF");
  const accentFg: "#080808" | "#FFFFFF" =
    contrastWithDark >= contrastWithLight ? "#080808" : "#FFFFFF";

  const luminance = getRelativeLuminance(normalized) ?? 1;
  let accentHover: string;
  if (normalized === "#FFFFFF") {
    accentHover = "#E5E5E5";
  } else if (luminance > 0.75) {
    accentHover = mixHex(rgb, [8, 8, 8], 0.1);
  } else {
    accentHover = mixHex(rgb, [255, 255, 255], 0.14);
  }

  return {
    accent: normalized,
    accentFg,
    accentHover,
    contrastOnDark: Math.round(contrastWithDark * 100) / 100,
  };
}
