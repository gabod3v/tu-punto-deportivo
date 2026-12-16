import { prisma } from "@/lib/prisma";
import { STANDARD_SHIPPING_CENTS } from "@/lib/format";
import { evaluateCoupon, normalizeCouponCode } from "@/modules/coupons/rules";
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
) {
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
    const variants = await tx.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: {
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
    });

    const variantMap = new Map(variants.map((v) => [v.id, v]));

    let subtotalCents = 0;
    const orderItemsData: Array<{
      productId: string;
      variantId: string;
      productName: string;
      productSlug: string;
      productImage: string;
      size: string;
      unitPriceCents: number;
      quantity: number;
    }> = [];

    for (const reqItem of normalizedItems) {
      const variant = variantMap.get(reqItem.variantId);
      if (!variant || !variant.product || !variant.product.active) {
        throw new OrderDomainError(
          "Uno de los productos del carrito ya no está disponible.",
          404
        );
      }

      if (variant.stock < reqItem.quantity) {
        throw new OrderDomainError(
          `Stock insuficiente para "${variant.product.name}" (talla ${variant.size}). Disponible: ${variant.stock}.`,
          409
        );
      }

      // Atomic conditional decrement to guarantee no overselling under concurrency
      const updated = await tx.productVariant.updateMany({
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
          `El stock de "${variant.product.name}" (talla ${variant.size}) cambió mientras procesábamos tu pedido. Verifica las cantidades disponibles.`,
          409
        );
      }

      subtotalCents += variant.product.priceCents * reqItem.quantity;
      orderItemsData.push({
        productId: variant.product.id,
        variantId: variant.id,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        productImage: variant.product.images[0]?.url ?? "",
        size: variant.size,
        unitPriceCents: variant.product.priceCents,
        quantity: reqItem.quantity,
      });
    }

    let discountCents = 0;
    let shippingCents = STANDARD_SHIPPING_CENTS;
    let totalCents = subtotalCents + shippingCents;
    let appliedCouponCode: string | null = null;

    const cleanCoupon = normalizeCouponCode(input.couponCode ?? "");
    if (cleanCoupon) {
      const coupon = await tx.coupon.findUnique({
        where: { code: cleanCoupon },
      });
      const evaluation = evaluateCoupon(coupon, cleanCoupon, subtotalCents);
      if (!evaluation.valid) {
        throw new OrderDomainError(
          evaluation.error ?? "Cupón inválido.",
          400
        );
      }
      discountCents = evaluation.discountCents;
      shippingCents = evaluation.shippingCents;
      totalCents = evaluation.totalCents;
      appliedCouponCode = evaluation.code;
    }

    const orderNumber = generateOrderNumber();

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: "pendiente",
        subtotalCents,
        discountCents,
        shippingCents,
        totalCents,
        couponCode: appliedCouponCode,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        shippingAddress: input.shippingAddress,
        shippingCity: input.shippingCity,
        shippingPostal: input.shippingPostal ?? "",
        shippingCountry: input.shippingCountry,
        notes: input.notes ?? "",
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    return order;
  });
}
