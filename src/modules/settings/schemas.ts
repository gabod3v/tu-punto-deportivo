import { z } from "zod";
import {
  getContrastWithDarkBase,
  MIN_DARK_CONTRAST,
} from "@/modules/settings/accents";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

function isLocalPathOrHttpUrl(value: string): boolean {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

export const updateStoreConfigSchema = z.object({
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
  accentColor: z
    .string()
    .trim()
    .regex(
      HEX_COLOR_REGEX,
      "Ingresa un color hexadecimal válido en formato #RRGGBB."
    )
    .refine(
      (hex) =>
        !HEX_COLOR_REGEX.test(hex) ||
        getContrastWithDarkBase(hex) >= MIN_DARK_CONTRAST,
      "El color elegido es demasiado oscuro para la base negra (contraste mínimo 4.5:1). Elige un tono más luminoso o uno de los presets."
    )
    .transform((hex) => hex.toUpperCase()),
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
});

export type UpdateStoreConfigInput = z.infer<typeof updateStoreConfigSchema>;
