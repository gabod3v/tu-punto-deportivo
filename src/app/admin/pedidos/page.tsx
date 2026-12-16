import { prisma } from "@/lib/prisma";
import { mapOrder } from "@/modules/db/mappers";
import {
  OrderManager,
  type AdminOrder,
} from "@/components/admin/OrderManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const rawOrders = await prisma.pedido.findMany({
    include: {
      items: true,
      usuario: { select: { id: true, nombre: true, correo: true } },
    },
    orderBy: { creadoEn: "desc" },
  });

  const serializedOrders: AdminOrder[] = rawOrders.map(mapOrder).map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    subtotalCents: order.subtotalCents,
    discountCents: order.discountCents,
    shippingCents: order.shippingCents,
    totalCents: order.totalCents,
    couponCode: order.couponCode,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingAddress: order.shippingAddress,
    shippingCity: order.shippingCity,
    shippingPostal: order.shippingPostal,
    shippingCountry: order.shippingCountry,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    user: order.user ?? null,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      productSlug: item.productSlug,
      productImage: item.productImage,
      size: item.size,
      unitPriceCents: item.unitPriceCents,
      quantity: item.quantity,
    })),
  }));

  return <OrderManager initialOrders={serializedOrders} />;
}
