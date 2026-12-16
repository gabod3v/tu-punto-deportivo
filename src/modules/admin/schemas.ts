import { z } from "zod";

export const variantInputSchema = z.object({
  id: z.string().optional(),
  size: z.string().trim().min(1, "Talla requerida.").max(12),
  stock: z
    .number()
    .int("El stock debe ser entero.")
    .min(0, "El stock no puede ser negativo.")
    .max(9999),
  sku: z.string().trim().min(2).max(40).optional(),
});

export const imageInputSchema = z.object({
  url: z.string().trim().min(1, "URL de imagen requerida."),
  alt: z.string().trim().min(1, "Texto alternativo requerido."),
  sortOrder: z.number().int().min(0).default(0),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Nombre requerido.").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "El slug solo puede usar minúsculas, números y guiones.")
    .optional(),
  subtitle: z.string().trim().max(180).optional().default(""),
  description: z.string().trim().min(10, "Descripción mínima de 10 caracteres.").max(2000),
  brandId: z.string().trim().min(1, "Marca requerida."),
  category: z.enum(["Partes de arriba", "Partes de abajo", "Calzado", "Accesorios"]),
  subcategory: z.string().trim().min(2, "Subcategoría requerida.").max(60),
  priceCents: z.number().int().min(100, "El precio mínimo es $1.00 USD."),
  colorway: z.string().trim().min(2, "Indica el color.").max(80),
  accentHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color hexadecimal inválido.")
    .optional()
    .default("#C6FF00"),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  variants: z.array(variantInputSchema).min(1, "Agrega al menos una talla con stock."),
  images: z.array(imageInputSchema).min(1, "Agrega al menos una imagen."),
});

export const updateProductSchema = createProductSchema.partial();

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
