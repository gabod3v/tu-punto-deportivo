import {
  resolveThemeTokens,
  type ThemeMode,
  type ThemePaletteValues,
  type ThemeTokens,
} from "@/modules/settings/accents";

export type { ThemeMode, ThemePaletteValues, ThemeTokens };

export interface StoreConfigValues extends ThemePaletteValues {
  storeName: string;
  shortName: string;
  tagline: string;
  footerDescription: string;
  logoUrl: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  whatsapp: string;
  instagram: string;
  supportEmail: string;
}

export interface MappedStoreConfig extends StoreConfigValues {
  tokens: ThemeTokens;
  updatedAt?: string;
}

export const DEFAULT_STORE_CONFIG_VALUES: StoreConfigValues = {
  storeName: "Tu Punto Deportivo",
  shortName: "TU PUNTO",
  tagline: "Tienda Multimarca",
  footerDescription:
    "Curaduría multimarca de indumentaria, calzado y equipamiento técnico para entrenamiento y competición.",
  logoUrl: "",
  themeMode: "oscuro",
  backgroundColor: "#080808",
  surfaceColor: "#121212",
  accentColor: "#FFFFFF",
  secondaryColor: "#E5E5E5",
  topBarColor: "#111111",
  heroEyebrow: "DISTRIBUIDORA MULTIMARCA · COLECCIÓN OFICIAL",
  heroTitle: "LAS MEJORES MARCAS. UN SOLO PUNTO.",
  heroSubtitle:
    "Curaduría deportiva de Nike, Adidas, On Cloud, Puma, Under Armour y New Balance.",
  heroImageUrl: "/images/campaigns/hero-main.jpg",
  whatsapp: "",
  instagram: "",
  supportEmail: "soporte@tupuntodeportivo.test",
};

export const DEFAULT_STORE_CONFIG: MappedStoreConfig = {
  ...DEFAULT_STORE_CONFIG_VALUES,
  tokens: resolveThemeTokens(DEFAULT_STORE_CONFIG_VALUES),
};
