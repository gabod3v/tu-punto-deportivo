import { z } from "zod";
import {
  DARK_MAX_BG_LUMINANCE,
  DARK_MAX_SURFACE_LUMINANCE,
  getContrastRatio,
  getRelativeLuminance,
  LIGHT_MIN_BG_LUMINANCE,
  LIGHT_MIN_SURFACE_LUMINANCE,
  MIN_PRIMARY_CONTRAST,
  parseHexRgb,
} from "@/modules/settings/accents";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

function isLocalPathOrHttpUrl(value: string): boolean {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

function hexColorSchema(defaultHex: string) {
  return z
    .string()
    .trim()
    .regex(
      HEX_COLOR_REGEX,
      "Ingresa un color hexadecimal válido en formato #RRGGBB."
    )
    .transform((hex) => hex.toUpperCase())
    .default(defaultHex);
}

export const DARK_MODE_LUMINANCE_ERROR =
  "En modo oscuro, el fondo y las superficies deben ser tonos oscuros para mantener el texto legible. Cambia a modo claro si buscas fondo blanco.";

export const LIGHT_MODE_LUMINANCE_ERROR =
  "En modo claro, el fondo y las superficies deben ser tonos claros para mantener el texto oscuro legible. Cambia a modo oscuro si buscas fondo negro.";

export const PRIMARY_CONTRAST_ERROR =
  "El color primario de botones tiene poco contraste contra el color de fondo elegido (mínimo 3.2:1).";

export const updateStoreConfigSchema = z
  .object({
    storeName: z
      .string()
      .trim()
      .min(2, "El nombre de la tienda debe tener al menos 2 caracteres.")
      .max(80, "El nombre de la tienda no puede superar 80 caracteres."),
    shortName: z
      .string()
      .trim()
      .min(2, "El nombre corto debe tener al menos 2 caracteres.")
      .max(24, "El nombre corto no puede superar 24 caracteres."),
    tagline: z
      .string()
      .trim()
      .min(2, "El eslogan debe tener al menos 2 caracteres.")
      .max(80, "El eslogan no puede superar 80 caracteres."),
    footerDescription: z
      .string()
      .trim()
      .min(10, "La descripción del pie debe tener al menos 10 caracteres.")
      .max(320, "La descripción del pie no puede superar 320 caracteres."),
    logoUrl: z
      .string()
      .trim()
      .max(500, "La URL del logo es demasiado larga.")
      .refine(
        (val) => val === "" || isLocalPathOrHttpUrl(val),
        "Ingresa una ruta local (/uploads/...) o una URL válida (https://...)."
      )
      .default(""),
    themeMode: z
      .enum(["oscuro", "claro"], {
        message: "Selecciona un modo de tema válido (oscuro o claro).",
      })
      .default("oscuro"),
    backgroundColor: hexColorSchema("#080808"),
    surfaceColor: hexColorSchema("#121212"),
    accentColor: hexColorSchema("#FFFFFF"),
    secondaryColor: hexColorSchema("#E5E5E5"),
    topBarColor: hexColorSchema("#111111"),
    heroEyebrow: z
      .string()
      .trim()
      .min(2, "La etiqueta superior de portada debe tener al menos 2 caracteres.")
      .max(90, "La etiqueta superior no puede superar 90 caracteres."),
    heroTitle: z
      .string()
      .trim()
      .min(3, "El título principal de portada debe tener al menos 3 caracteres.")
      .max(120, "El título principal no puede superar 120 caracteres."),
    heroSubtitle: z
      .string()
      .trim()
      .min(6, "El subtítulo de portada debe tener al menos 6 caracteres.")
      .max(260, "El subtítulo no puede superar 260 caracteres."),
    heroImageUrl: z
      .string()
      .trim()
      .min(1, "La imagen de portada es obligatoria.")
      .max(500, "La URL de la imagen de portada es demasiado larga.")
      .refine(
        isLocalPathOrHttpUrl,
        "Ingresa una ruta local (/images/...) o una URL válida (https://...)."
      ),
    whatsapp: z
      .string()
      .trim()
      .max(80, "El contacto de WhatsApp no puede superar 80 caracteres.")
      .default(""),
    instagram: z
      .string()
      .trim()
      .max(200, "El enlace o usuario de Instagram no puede superar 200 caracteres.")
      .refine(
        (val) =>
          val === "" ||
          /^https?:\/\//i.test(val) ||
          /^@?[a-zA-Z0-9._]{1,40}$/.test(val),
        "Ingresa una URL de Instagram (https://instagram.com/...) o usuario (@cuenta)."
      )
      .default(""),
    supportEmail: z
      .string()
      .trim()
      .max(120, "El correo de soporte no puede superar 120 caracteres.")
      .refine(
        (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Ingresa un correo de soporte válido."
      )
      .default(""),
  })
  .superRefine((data, ctx) => {
    const validBg = parseHexRgb(data.backgroundColor) !== null;
    const validSurface = parseHexRgb(data.surfaceColor) !== null;
    const validAccent = parseHexRgb(data.accentColor) !== null;

    if (data.themeMode === "oscuro") {
      if (validBg && getRelativeLuminance(data.backgroundColor) > DARK_MAX_BG_LUMINANCE) {
        ctx.addIssue({
          code: "custom",
          path: ["backgroundColor"],
          message: DARK_MODE_LUMINANCE_ERROR,
        });
      }
      if (
        validSurface &&
        getRelativeLuminance(data.surfaceColor) > DARK_MAX_SURFACE_LUMINANCE
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["surfaceColor"],
          message: DARK_MODE_LUMINANCE_ERROR,
        });
      }
    } else if (data.themeMode === "claro") {
      if (validBg && getRelativeLuminance(data.backgroundColor) < LIGHT_MIN_BG_LUMINANCE) {
        ctx.addIssue({
          code: "custom",
          path: ["backgroundColor"],
          message: LIGHT_MODE_LUMINANCE_ERROR,
        });
      }
      if (
        validSurface &&
        getRelativeLuminance(data.surfaceColor) < LIGHT_MIN_SURFACE_LUMINANCE
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["surfaceColor"],
          message: LIGHT_MODE_LUMINANCE_ERROR,
        });
      }
    }

    if (
      validAccent &&
      validBg &&
      getContrastRatio(data.accentColor, data.backgroundColor) <
        MIN_PRIMARY_CONTRAST
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["accentColor"],
        message: PRIMARY_CONTRAST_ERROR,
      });
    }
  });

export type UpdateStoreConfigInput = z.infer<typeof updateStoreConfigSchema>;
