import { z } from "zod";

export const checkoutItemSchema = z.object({
  variantId: z.string().min(1, "Variante inválida."),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero.")
    .min(1, "La cantidad mínima es 1.")
    .max(999, "Cantidad máxima superada."),
});

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre de quien recibe el pedido.")
    .max(100),
  customerEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido."),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Ingresa un teléfono de contacto válido.")
    .max(30),
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Ingresa la dirección completa de envío.")
    .max(300),
  shippingCity: z
    .string()
    .trim()
    .min(2, "Ingresa la ciudad.")
    .max(80),
  shippingPostal: z.string().trim().max(20).optional().default(""),
  shippingCountry: z
    .string()
    .trim()
    .min(2, "Ingresa el país.")
    .max(80),
  notes: z.string().trim().max(400).optional().default(""),
  couponCode: z.string().trim().max(40).optional().default(""),
  items: z
    .array(checkoutItemSchema)
    .min(1, "Tu carrito está vacío."),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["pendiente", "enviado", "entregado"], {
    message: "Estado inválido. Usa pendiente, enviado o entregado.",
  }),
});
