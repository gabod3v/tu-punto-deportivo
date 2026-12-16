import type { ConfiguracionTienda } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { resolveAccentTokens } from "@/modules/settings/accents";
import type { UpdateStoreConfigInput } from "@/modules/settings/schemas";
import {
  DEFAULT_STORE_CONFIG,
  DEFAULT_STORE_CONFIG_VALUES,
  type MappedStoreConfig,
  type StoreConfigValues,
} from "@/modules/settings/types";

export {
  DEFAULT_STORE_CONFIG,
  DEFAULT_STORE_CONFIG_VALUES,
  type MappedStoreConfig,
  type StoreConfigValues,
};

function toPrismaData(values: StoreConfigValues) {
  return {
    nombreTienda: values.storeName,
    nombreCorto: values.shortName,
    eslogan: values.tagline,
    descripcionPie: values.footerDescription,
    logoUrl: values.logoUrl,
    colorAcento: values.accentColor.toUpperCase(),
    heroEtiqueta: values.heroEyebrow,
    heroTitulo: values.heroTitle,
    heroSubtitulo: values.heroSubtitle,
    heroImagenUrl: values.heroImageUrl,
    whatsappContacto: values.whatsapp,
    instagramUrl: values.instagram,
    correoSoporte: values.supportEmail,
  };
}

export function mapStoreConfig(row: ConfiguracionTienda): MappedStoreConfig {
  const tokens = resolveAccentTokens(row.colorAcento);
  return {
    storeName: row.nombreTienda,
    shortName: row.nombreCorto,
    tagline: row.eslogan,
    footerDescription: row.descripcionPie,
    logoUrl: row.logoUrl,
    accentColor: tokens.accent,
    heroEyebrow: row.heroEtiqueta,
    heroTitle: row.heroTitulo,
    heroSubtitle: row.heroSubtitulo,
    heroImageUrl: row.heroImagenUrl,
    whatsapp: row.whatsappContacto,
    instagram: row.instagramUrl,
    supportEmail: row.correoSoporte,
    tokens,
    updatedAt: row.actualizadoEn.toISOString(),
  };
}

export async function getStoreConfig(): Promise<MappedStoreConfig> {
  try {
    const existing = await prisma.configuracionTienda.findUnique({
      where: { id: "principal" },
    });
    if (existing) {
      return mapStoreConfig(existing);
    }

    const created = await prisma.configuracionTienda.upsert({
      where: { id: "principal" },
      update: {},
      create: {
        id: "principal",
        ...toPrismaData(DEFAULT_STORE_CONFIG_VALUES),
      },
    });
    return mapStoreConfig(created);
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
}

export async function updateStoreConfig(
  input: UpdateStoreConfigInput
): Promise<MappedStoreConfig> {
  const data = toPrismaData(input);
  const updated = await prisma.configuracionTienda.upsert({
    where: { id: "principal" },
    update: data,
    create: {
      id: "principal",
      ...data,
    },
  });
  return mapStoreConfig(updated);
}

export async function resetStoreConfigToTemplate(): Promise<MappedStoreConfig> {
  return updateStoreConfig(DEFAULT_STORE_CONFIG_VALUES);
}
