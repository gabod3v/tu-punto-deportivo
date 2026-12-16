import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  DollarSign,
  Package,
  ShoppingBag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { mapOrder, mapProduct } from "@/modules/db/mappers";
import { formatOrderDate, formatUSD, ORDER_STATUS_META } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [rawProducts, rawOrders] = await Promise.all([
    prisma.producto.findMany({
      include: {
        variantes: { orderBy: { id: "asc" } },
        imagenes: { orderBy: { orden: "asc" }, take: 1 },
      },
      orderBy: { creadoEn: "desc" },
    }),
    prisma.pedido.findMany({
      include: {
        items: true,
      },
      orderBy: { creadoEn: "desc" },
    }),
  ]);

  const products = rawProducts.map(mapProduct);
  const orders = rawOrders.map(mapOrder);

  const activeProductsCount = products.filter((p) => p.active).length;
  const totalProductsCount = products.length;

  let totalStockUnits = 0;
  const lowStockAlerts: Array<{
    variantId: string;
    productId: string;
    productName: string;
    category: string;
    imageUrl: string | null;
    size: string;
    sku: string;
    stock: number;
  }> = [];

  for (const product of products) {
    for (const variant of product.variants) {
      totalStockUnits += variant.stock;
      if (variant.stock <= 3) {
        lowStockAlerts.push({
          variantId: variant.id,
          productId: product.id,
          productName: product.name,
          category: product.category,
          imageUrl: product.images[0]?.url ?? null,
          size: variant.size,
          sku: variant.sku,
          stock: variant.stock,
        });
      }
    }
  }

  lowStockAlerts.sort((a, b) => a.stock - b.stock);

  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "pendiente"
  ).length;
  const totalRevenueCents = orders.reduce((sum, o) => sum + o.totalCents, 0);
  const latestOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <section aria-label="Indicadores clave">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#141720] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Productos activos
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C6FF00]/15 text-[#C6FF00]">
                <Package className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-extrabold text-white">
              {activeProductsCount}
            </p>
            <p className="mt-1 text-xs text-white/55">
              de {totalProductsCount} en catálogo total
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141720] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Unidades en stock
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
                <Boxes className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-extrabold text-white">
              {totalStockUnits}
            </p>
            <p className="mt-1 text-xs text-amber-300">
              {lowStockAlerts.length === 0
                ? "Sin variantes en stock bajo"
                : `${lowStockAlerts.length} ${
                    lowStockAlerts.length === 1
                      ? "variante con stock bajo"
                      : "variantes con stock bajo"
                  } (≤ 3)`}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141720] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Pedidos totales
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-extrabold text-white">
              {totalOrdersCount}
            </p>
            <p className="mt-1 text-xs text-white/60">
              <span className="font-semibold text-amber-300">
                {pendingOrdersCount}
              </span>{" "}
              {pendingOrdersCount === 1
                ? "pendiente de envío"
                : "pendientes de envío"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141720] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Ingresos totales
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-400/15 text-[#C6FF00]">
                <DollarSign className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-extrabold text-[#C6FF00]">
              {formatUSD(totalRevenueCents)}
            </p>
            <p className="mt-1 text-xs text-white/55">
              Facturación acumulada en USD
            </p>
          </div>
        </div>
      </section>

      {/* Low Stock Alerts & Latest Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low-stock alerts */}
        <section
          aria-labelledby="low-stock-heading"
          className="flex flex-col rounded-2xl border border-white/10 bg-[#141720] p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="low-stock-heading"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Alertas de stock bajo
                </h2>
                <p className="text-xs text-white/55">
                  Tallas con 3 o menos unidades disponibles
                </p>
              </div>
            </div>

            <Link
              href="/admin/productos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6FF00] transition-opacity hover:opacity-80"
            >
              <span>Gestionar stock</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {lowStockAlerts.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-white/80">
                Todo el inventario tiene niveles saludables.
              </p>
              <p className="mt-1 text-xs text-white/50">
                No existen tallas con 3 o menos unidades en este momento.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {lowStockAlerts.slice(0, 8).map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#101218]">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.productName}
                      </p>
                      <p className="text-xs text-white/55">
                        Talla{" "}
                        <span className="font-semibold text-white/85">
                          {item.size}
                        </span>{" "}
                        · {item.sku}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold ${
                      item.stock === 0
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                        : "border-amber-500/35 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {item.stock === 0
                      ? "Agotado"
                      : `${item.stock} ${item.stock === 1 ? "ud." : "uds."}`}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {lowStockAlerts.length > 8 ? (
            <div className="mt-4 border-t border-white/10 pt-3 text-right">
              <Link
                href="/admin/productos"
                className="text-xs font-semibold text-[#C6FF00] hover:underline"
              >
                Ver las {lowStockAlerts.length} alertas en Productos →
              </Link>
            </div>
          ) : null}
        </section>

        {/* Latest 5 orders */}
        <section
          aria-labelledby="latest-orders-heading"
          className="flex flex-col rounded-2xl border border-white/10 bg-[#141720] p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C6FF00]/15 text-[#C6FF00]">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="latest-orders-heading"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Últimos pedidos
                </h2>
                <p className="text-xs text-white/55">
                  Actividad reciente de compras en tienda
                </p>
              </div>
            </div>

            <Link
              href="/admin/pedidos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6FF00] transition-opacity hover:opacity-80"
            >
              <span>Ver todos</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {latestOrders.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-white/80">
                Aún no se registran pedidos.
              </p>
              <p className="mt-1 text-xs text-white/50">
                Los pedidos confirmados aparecerán aquí en tiempo real.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {latestOrders.map((order) => {
                const statusMeta =
                  ORDER_STATUS_META[order.status] ??
                  ORDER_STATUS_META.pendiente;
                const totalUnits = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0
                );

                return (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-white">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-white/60">
                        {order.customerName} · {totalUnits}{" "}
                        {totalUnits === 1 ? "artículo" : "artículos"} ·{" "}
                        {formatOrderDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-[#C6FF00]">
                        {formatUSD(order.totalCents)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-auto border-t border-white/10 pt-4">
            <Link
              href="/admin/pedidos"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#C6FF00]/40 hover:bg-white/[0.08] hover:text-[#C6FF00]"
            >
              <span>Administrar estados de pedidos</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
