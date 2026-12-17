export const DARK_BASE_HEX = "#080808";
export const MIN_DARK_CONTRAST = 4.5;
export const MIN_PRIMARY_CONTRAST = 3.2;

export const DARK_MAX_BG_LUMINANCE = 0.18;
export const DARK_MAX_SURFACE_LUMINANCE = 0.22;
export const LIGHT_MIN_BG_LUMINANCE = 0.55;
export const LIGHT_MIN_SURFACE_LUMINANCE = 0.48;

export type ThemeMode = "oscuro" | "claro";

export interface ThemePaletteValues {
  themeMode: ThemeMode;
  backgroundColor: string;
  surfaceColor: string;
  accentColor: string;
  secondaryColor: string;
  topBarColor: string;
}

export interface ThemePreset extends ThemePaletteValues {
  id: string;
  name: string;
}

export const THEME_PRESETS: readonly ThemePreset[] = [
  // Oscuros (themeMode: "oscuro")
  {
    id: "puma-speed-oscuro",
    name: "PUMA Speed Oscuro",
    themeMode: "oscuro",
    backgroundColor: "#0A0A0A",
    surfaceColor: "#141414",
    accentColor: "#FFFFFF",
    secondaryColor: "#E11D48",
    topBarColor: "#141414",
  },
  {
    id: "nike-oscuro",
    name: "Nike Editorial Oscuro",
    themeMode: "oscuro",
    backgroundColor: "#080808",
    surfaceColor: "#121212",
    accentColor: "#FFFFFF",
    secondaryColor: "#E5E5E5",
    topBarColor: "#111111",
  },
  {
    id: "noche-volt",
    name: "Noche Volt Pro",
    themeMode: "oscuro",
    backgroundColor: "#080A0E",
    surfaceColor: "#12161F",
    accentColor: "#C6FF00",
    secondaryColor: "#38BDF8",
    topBarColor: "#0F131B",
  },
  {
    id: "obsidiana-carmesi",
    name: "Obsidiana Carmesí",
    themeMode: "oscuro",
    backgroundColor: "#0B0809",
    surfaceColor: "#161113",
    accentColor: "#FF3B5C",
    secondaryColor: "#FDA4AF",
    topBarColor: "#140D10",
  },
  {
    id: "azul-medianoche",
    name: "Azul Medianoche",
    themeMode: "oscuro",
    backgroundColor: "#070B14",
    surfaceColor: "#101827",
    accentColor: "#38BDF8",
    secondaryColor: "#F59E0B",
    topBarColor: "#0C1322",
  },
  // Claros (themeMode: "claro")
  {
    id: "puma-clasico-blanco",
    name: "PUMA Clásico Blanco",
    themeMode: "claro",
    backgroundColor: "#FFFFFF",
    surfaceColor: "#F4F4F4",
    accentColor: "#111111",
    secondaryColor: "#E11D48",
    topBarColor: "#111111",
  },
  {
    id: "nike-clasico-blanco",
    name: "Nike Clásico Blanco",
    themeMode: "claro",
    backgroundColor: "#FFFFFF",
    surfaceColor: "#F5F5F5",
    accentColor: "#111111",
    secondaryColor: "#E11D48",
    topBarColor: "#111111",
  },
  {
    id: "marfil-club",
    name: "Marfil & Club Verde",
    themeMode: "claro",
    backgroundColor: "#FAF9F5",
    surfaceColor: "#EFECE4",
    accentColor: "#064E3B",
    secondaryColor: "#B45309",
    topBarColor: "#064E3B",
  },
  {
    id: "hielo-royal",
    name: "Hielo & Azul Royal",
    themeMode: "claro",
    backgroundColor: "#F8FAFC",
    surfaceColor: "#EEF2F6",
    accentColor: "#0F172A",
    secondaryColor: "#2563EB",
    topBarColor: "#0F172A",
  },
  {
    id: "arena-track",
    name: "Arena & Rojo Track",
    themeMode: "claro",
    backgroundColor: "#FDFCFB",
    surfaceColor: "#F3EFEA",
    accentColor: "#DC2626",
    secondaryColor: "#111111",
    topBarColor: "#111111",
  },
] as const;

export const DEFAULT_DARK_THEME_PRESET: ThemePreset =
  THEME_PRESETS.find((preset) => preset.id === "puma-speed-oscuro") ??
  THEME_PRESETS[0];
export const DEFAULT_LIGHT_THEME_PRESET: ThemePreset =
  THEME_PRESETS.find((preset) => preset.id === "puma-clasico-blanco") ??
  THEME_PRESETS[5];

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

export interface ThemeTokens {
  isLight: boolean;
  bg: string;
  surface: string;
  tile: string;
  input: string;
  headerBg: string;
  text: "#111111" | "#FFFFFF";
  textMuted: "#525252" | "#A3A3A3";
  textSubtle: "#737373";
  border: string;
  borderStrong: string;
  accent: string;
  accentFg: "#080808" | "#FFFFFF";
  accentHover: string;
  secondary: string;
  secondaryFg: "#080808" | "#FFFFFF";
  secondaryText: string;
  topBarBg: string;
  topBarFg: "#111111" | "#FFFFFF";
  topBarMuted: string;
  contrastPrimaryOnBg: number;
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

function normalizeHex(candidate: string | undefined, fallback: string): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  return parseHexRgb(trimmed) ? trimmed.toUpperCase() : fallback;
}

function srgbChannelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb;
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

export function getContrastRatio(hexA: string, hexB: string): number {
  if (!parseHexRgb(hexA) || !parseHexRgb(hexB)) return 0;
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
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

function pickOptimalFg<TDark extends string, TLight extends string>(
  bgHex: string,
  darkFg: TDark,
  lightFg: TLight
): TDark | TLight {
  const contrastDark = getContrastRatio(bgHex, darkFg);
  const contrastLight = getContrastRatio(bgHex, lightFg);
  return contrastDark >= contrastLight ? darkFg : lightFg;
}

function computeHoverColor(hex: string, isLightMode: boolean): string {
  const rgb = parseHexRgb(hex) ?? [255, 255, 255];
  const lum = getRelativeLuminance(hex);
  if (hex === "#FFFFFF") return "#E5E5E5";
  if (hex === "#111111" || lum < 0.04) {
    return mixHex(rgb, [255, 255, 255], 0.16);
  }
  if (lum > 0.72) {
    return mixHex(rgb, [8, 8, 8], 0.12);
  }
  return isLightMode
    ? mixHex(rgb, [8, 8, 8], 0.14)
    : mixHex(rgb, [255, 255, 255], 0.14);
}

export function resolveAccentTokens(hex: string): AccentTokens {
  const normalized = normalizeHex(hex, "#FFFFFF");
  const accentFg = pickOptimalFg(normalized, "#080808", "#FFFFFF");
  const accentHover = computeHoverColor(normalized, false);
  const contrastWithDark = getContrastRatio(normalized, DARK_BASE_HEX);

  return {
    accent: normalized,
    accentFg,
    accentHover,
    contrastOnDark: Math.round(contrastWithDark * 100) / 100,
  };
}

export function resolveThemeTokens(
  config: Partial<ThemePaletteValues>
): ThemeTokens {
  const themeMode: ThemeMode =
    config.themeMode === "claro" ? "claro" : "oscuro";
  const isLight = themeMode === "claro";
  const baseDefaults = isLight
    ? DEFAULT_LIGHT_THEME_PRESET
    : DEFAULT_DARK_THEME_PRESET;

  const bg = normalizeHex(config.backgroundColor, baseDefaults.backgroundColor);
  const surface = normalizeHex(config.surfaceColor, baseDefaults.surfaceColor);
  const accent = normalizeHex(config.accentColor, baseDefaults.accentColor);
  const secondary = normalizeHex(
    config.secondaryColor,
    baseDefaults.secondaryColor
  );
  const topBarBg = normalizeHex(config.topBarColor, baseDefaults.topBarColor);

  const bgRgb = parseHexRgb(bg) ?? (isLight ? [255, 255, 255] : [8, 8, 8]);
  const surfaceRgb =
    parseHexRgb(surface) ?? (isLight ? [245, 245, 245] : [18, 18, 18]);

  const tile = isLight
    ? mixHex(surfaceRgb, [17, 17, 17], 0.03)
    : mixHex(surfaceRgb, [255, 255, 255], 0.035);

  const input = isLight
    ? "#FFFFFF"
    : mixHex(surfaceRgb, [255, 255, 255], 0.025);

  const headerBg = `rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, 0.92)`;

  const text: "#111111" | "#FFFFFF" = isLight ? "#111111" : "#FFFFFF";
  const textMuted: "#525252" | "#A3A3A3" = isLight ? "#525252" : "#A3A3A3";
  const textSubtle: "#737373" = "#737373";

  const border = isLight
    ? "rgba(17, 17, 17, 0.10)"
    : "rgba(255, 255, 255, 0.09)";
  const borderStrong = isLight
    ? "rgba(17, 17, 17, 0.24)"
    : "rgba(255, 255, 255, 0.24)";

  const accentFg = pickOptimalFg(accent, "#080808", "#FFFFFF");
  const accentHover = computeHoverColor(accent, isLight);

  const secondaryFg = pickOptimalFg(secondary, "#080808", "#FFFFFF");
  const secondaryText =
    getContrastRatio(secondary, bg) >= MIN_PRIMARY_CONTRAST
      ? secondary
      : textMuted;

  const topBarFg = pickOptimalFg(topBarBg, "#111111", "#FFFFFF");
  const topBarMuted =
    topBarFg === "#FFFFFF"
      ? "rgba(255,255,255,0.74)"
      : "rgba(17,17,17,0.72)";

  const contrastPrimaryOnBg =
    Math.round(getContrastRatio(accent, bg) * 100) / 100;

  return {
    isLight,
    bg,
    surface,
    tile,
    input,
    headerBg,
    text,
    textMuted,
    textSubtle,
    border,
    borderStrong,
    accent,
    accentFg,
    accentHover,
    secondary,
    secondaryFg,
    secondaryText,
    topBarBg,
    topBarFg,
    topBarMuted,
    contrastPrimaryOnBg,
  };
}
