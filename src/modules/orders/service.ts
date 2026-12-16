import { prisma } from "@/lib/prisma";
import { STANDARD_SHIPPING_CENTS } from "@/lib/format";
import { evaluateCoupon, normalizeCouponCode } from "@/modules/coupons/rules";
import { mapCoupon, mapOrder, type MappedOrder } from "@/modules/db/mappers";
import { z } from "zod";
import { createOrderSchema } from "./schemas";

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export class OrderDomainError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `TPD-${year}-${rand}`;
}

export async function createAtomicOrder(
  input: CreateOrderInput,
  userId: string | null
): Promise<MappedOrder> {
  // Merge duplicate variantIds in case client sent duplicates
  const quantityByVariant = new Map<string, number>();
  for (const item of input.items) {
    quantityByVariant.set(
      item.variantId,
      (quantityByVariant.get(item.variantId) ?? 0) + item.quantity
    );
  }
  const normalizedItems = Array.from(quantityByVariant.entries()).map(
    ([variantId, quantity]) => ({ variantId, quantity })
  );

  return prisma.$transaction(async (tx) => {
    const variantIds = normalizedItems.map((i) => i.variantId);
    const variants = await tx.varianteProducto.findMany({
      where: { id: { in: variantIds } },
      include: {
        producto: {
          include: {
            imagenes: { orderBy: { orden: "asc" }, take: 1 },
          },
        },
      },
    });

    const variantMap = new Map(variants.map((v) => [v.id, v]));

    let subtotalCentavos = 0;
    const orderItemsData: Array<{
      productoId: string;
      varianteId: string;
      nombreProducto: string;
      slugProducto: string;
      imagenProducto: string;
      talla: string;
      precioUnitarioCentavos: number;
      cantidad: number;
    }> = [];

    for (const reqItem of normalizedItems) {
      const variant = variantMap.get(reqItem.variantId);
      if (!variant || !variant.producto || !variant.producto.activo) {
        throw new OrderDomainError(
          "Uno de los productos del carrito ya no está disponible.",
          404
        );
      }

      if (variant.stock < reqItem.quantity) {
        throw new OrderDomainError(
          `Stock insuficiente para "${variant.producto.nombre}" (talla ${variant.talla}). Disponible: ${variant.stock}.`,
          409
        );
      }

      // Atomic conditional decrement to guarantee no overselling under concurrency
      const updated = await tx.varianteProducto.updateMany({
        where: {
          id: variant.id,
          stock: { gte: reqItem.quantity },
        },
        data: {
          stock: { decrement: reqItem.quantity },
        },
      });

      if (updated.count === 0) {
        throw new OrderDomainError(
          `El stock de "${variant.producto.nombre}" (talla ${variant.talla}) cambió mientras procesábamos tu pedido. Verifica las cantidades disponibles.`,
          409
        );
      }

      subtotalCentavos += variant.producto.precioCentavos * reqItem.quantity;
      orderItemsData.push({
        productoId: variant.producto.id,
        varianteId: variant.id,
        nombreProducto: variant.producto.nombre,
        slugProducto: variant.producto.slug,
        imagenProducto: variant.producto.imagenes[0]?.url ?? "",
        talla: variant.talla,
        precioUnitarioCentavos: variant.producto.precioCentavos,
        cantidad: reqItem.quantity,
      });
    }

    let descuentoCentavos = 0;
    let envioCentavos = STANDARD_SHIPPING_CENTS;
    let totalCentavos = subtotalCentavos + envioCentavos;
    let codigoCuponAplicado: string | null = null;

    const cleanCoupon = normalizeCouponCode(input.couponCode ?? "");
    if (cleanCoupon) {
      const coupon = await tx.cupon.findUnique({
        where: { codigo: cleanCoupon },
      });
      const evaluation = evaluateCoupon(
        coupon ? mapCoupon(coupon) : null,
        cleanCoupon,
        subtotalCentavos
      );
      if (!evaluation.valid) {
        throw new OrderDomainError(
          evaluation.error ?? "Cupón inválido.",
          400
        );
      }
      descuentoCentavos = evaluation.discountCents;
      envioCentavos = evaluation.shippingCents;
      totalCentavos = evaluation.totalCents;
      codigoCuponAplicado = evaluation.code;
    }

    const numeroPedido = generateOrderNumber();

    const order = await tx.pedido.create({
      data: {
        numeroPedido,
        usuarioId: userId,
        estado: "pendiente",
        subtotalCentavos,
        descuentoCentavos,
        envioCentavos,
        totalCentavos,
        codigoCupon: codigoCuponAplicado,
        nombreCliente: input.customerName,
        correoCliente: input.customerEmail,
        telefonoCliente: input.customerPhone,
        direccionEnvio: input.shippingAddress,
        ciudadEnvio: input.shippingCity,
        codigoPostalEnvio: input.shippingPostal ?? "",
        paisEnvio: input.shippingCountry,
        notas: input.notes ?? "",
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    return mapOrder(order);
  });
}
