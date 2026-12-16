import {
  type AccentTokens,
  resolveAccentTokens,
} from "@/modules/settings/accents";

export interface StoreConfigValues {
  storeName: string;
  shortName: string;
  tagline: string;
  footerDescription: string;
  logoUrl: string;
  accentColor: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  whatsapp: string;
  instagram: string;
  supportEmail: string;
}

export interface MappedStoreConfig extends StoreConfigValues {
  tokens: AccentTokens;
  updatedAt?: string;
}

export const DEFAULT_STORE_CONFIG_VALUES: StoreConfigValues = {
  storeName: "Tu Punto Deportivo",
  shortName: "TU PUNTO",
  tagline: "Tienda Multimarca",
  footerDescription:
    "Curaduría multimarca de indumentaria, calzado y equipamiento técnico para entrenamiento y competición.",
  logoUrl: "",
  accentColor: "#FFFFFF",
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
  tokens: resolveAccentTokens(DEFAULT_STORE_CONFIG_VALUES.accentColor),
};
