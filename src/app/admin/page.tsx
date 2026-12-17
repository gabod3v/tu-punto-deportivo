import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  DollarSign,
  Moon,
  Package,
  Palette,
  ShoppingBag,
  Sun,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { mapOrder, mapProduct } from "@/modules/db/mappers";
import { formatOrderDate, formatUSD, ORDER_STATUS_META } from "@/lib/format";
import { getStoreConfig } from "@/modules/settings/service";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [rawProducts, rawOrders, storeConfig] = await Promise.all([
    prisma.producto.findMany({
      include: {
        marca: true,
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
    getStoreConfig(),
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
      {/* Monochrome KPI Grid */}
      <section aria-label="Indicadores clave">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-muted)]">
                Productos activos
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tpd-input)] text-[var(--tpd-text-muted)]">
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tabular-nums text-[var(--tpd-text)]">
              {activeProductsCount}
            </p>
            <p className="mt-1 text-xs text-[var(--tpd-text-subtle)]">
              de {totalProductsCount} en catálogo total
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-muted)]">
                Unidades en stock
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tpd-input)] text-[var(--tpd-text-muted)]">
                <Boxes className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tabular-nums text-[var(--tpd-text)]">
              {totalStockUnits}
            </p>
            <p
              className={`mt-1 text-xs ${
                lowStockAlerts.length > 0
                  ? "text-amber-300"
                  : "text-[var(--tpd-text-subtle)]"
              }`}
            >
              {lowStockAlerts.length === 0
                ? "Sin variantes en stock bajo"
                : `${lowStockAlerts.length} ${
                    lowStockAlerts.length === 1
                      ? "variante con stock bajo"
                      : "variantes con stock bajo"
                  } (≤ 3)`}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-muted)]">
                Pedidos totales
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tpd-input)] text-[var(--tpd-text-muted)]">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tabular-nums text-[var(--tpd-text)]">
              {totalOrdersCount}
            </p>
            <p className="mt-1 text-xs text-[var(--tpd-text-muted)]">
              <span className="font-medium text-amber-300">
                {pendingOrdersCount}
              </span>{" "}
              {pendingOrdersCount === 1
                ? "pendiente de envío"
                : "pendientes de envío"}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-muted)]">
                Ingresos totales
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tpd-input)] text-emerald-400">
                <DollarSign className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tabular-nums text-[var(--tpd-text)]">
              {formatUSD(totalRevenueCents)}
            </p>
            <p className="mt-1 text-xs text-[var(--tpd-text-subtle)]">
              Facturación acumulada en USD
            </p>
          </div>
        </div>
      </section>

      {/* White-Label Appearance Quick Card */}
      <section aria-label="Personalización de apariencia y marca">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-input)] text-[var(--tpd-text)]">
              <Palette className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-medium text-[var(--tpd-text)]">
                  Apariencia y marca blanca
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-input)] px-2.5 py-0.5 text-xs font-medium text-[var(--tpd-text)]">
                  {storeConfig.themeMode === "claro" ? (
                    <Sun className="h-3 w-3 text-amber-300" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3 w-3 text-sky-300" aria-hidden="true" />
                  )}
                  <span>
                    {storeConfig.themeMode === "claro"
                      ? "Tema Claro"
                      : "Tema Oscuro"}
                  </span>
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-input)] px-2.5 py-1 text-xs text-[var(--tpd-text-muted)]"
                  aria-label="Paleta activa de 5 colores"
                >
                  {[
                    { label: "Fondo", hex: storeConfig.tokens.bg },
                    { label: "Superficie", hex: storeConfig.tokens.surface },
                    { label: "Primario", hex: storeConfig.tokens.accent },
                    { label: "Secundario", hex: storeConfig.tokens.secondary },
                    {
                      label: "Barra superior",
                      hex: storeConfig.tokens.topBarBg,
                    },
                  ].map((swatch) => (
                    <span
                      key={swatch.label}
                      title={`${swatch.label}: ${swatch.hex}`}
                      aria-label={`${swatch.label}: ${swatch.hex}`}
                      className="h-3 w-3 rounded-full border border-[var(--tpd-border-strong)]"
                      style={{
                        backgroundColor: swatch.hex,
                        forcedColorAdjust: "none",
                      }}
                    />
                  ))}
                  <span className="ml-0.5 font-mono text-[11px]">
                    {storeConfig.tokens.accent}
                  </span>
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--tpd-text-muted)]">
                Marca activa:{" "}
                <strong className="font-medium text-[var(--tpd-text)]">
                  {storeConfig.storeName}
                </strong>{" "}
                ({storeConfig.shortName}) · Configura tema claro u oscuro,
                paleta de 5 colores con validación WCAG, identidad, logo y
                portada principal.
              </p>
            </div>
          </div>

          <Link
            href="/admin/apariencia"
            className="btn-nike-outline inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 px-5 py-2.5 text-sm"
          >
            <span>Personalizar marca</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Low Stock Alerts & Latest Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low-stock alerts */}
        <section
          aria-labelledby="low-stock-heading"
          className="flex flex-col rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--tpd-border)] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="low-stock-heading"
                  className="text-lg font-medium tracking-tight text-[var(--tpd-text)]"
                >
                  Alertas de stock bajo
                </h2>
                <p className="text-xs text-[var(--tpd-text-subtle)]">
                  Tallas con 3 o menos unidades disponibles
                </p>
              </div>
            </div>

            <Link
              href="/admin/productos"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
            >
              <span>Gestionar stock</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {lowStockAlerts.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-[var(--tpd-text)]">
                Todo el inventario tiene niveles saludables.
              </p>
              <p className="mt-1 text-xs text-[var(--tpd-text-subtle)]">
                No existen tallas con 3 o menos unidades en este momento.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--tpd-border)]">
              {lowStockAlerts.slice(0, 8).map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[var(--tpd-input)]">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--tpd-text)]">
                        {item.productName}
                      </p>
                      <p className="text-xs text-[var(--tpd-text-subtle)]">
                        Talla{" "}
                        <span className="font-medium text-[var(--tpd-text-muted)]">
                          {item.size}
                        </span>{" "}
                        · {item.sku}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      item.stock === 0
                        ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
                        : "border-amber-500/30 bg-amber-500/15 text-amber-300"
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
            <div className="mt-4 border-t border-[var(--tpd-border)] pt-3 text-right">
              <Link
                href="/admin/productos"
                className="text-xs font-medium text-[var(--tpd-text)] underline-offset-4 hover:underline"
              >
                Ver las {lowStockAlerts.length} alertas en Productos →
              </Link>
            </div>
          ) : null}
        </section>

        {/* Latest 5 orders */}
        <section
          aria-labelledby="latest-orders-heading"
          className="flex flex-col rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--tpd-border)] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tpd-input)] text-[var(--tpd-text-muted)]">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="latest-orders-heading"
                  className="text-lg font-medium tracking-tight text-[var(--tpd-text)]"
                >
                  Últimos pedidos
                </h2>
                <p className="text-xs text-[var(--tpd-text-subtle)]">
                  Actividad reciente de compras en tienda
                </p>
              </div>
            </div>

            <Link
              href="/admin/pedidos"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
            >
              <span>Ver todos</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {latestOrders.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-[var(--tpd-text)]">
                Aún no se registran pedidos.
              </p>
              <p className="mt-1 text-xs text-[var(--tpd-text-subtle)]">
                Los pedidos confirmados aparecerán aquí en tiempo real.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--tpd-border)]">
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
                        <span className="font-mono text-sm font-semibold text-[var(--tpd-text)]">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-[var(--tpd-text-subtle)]">
                        {order.customerName} · {totalUnits}{" "}
                        {totalUnits === 1 ? "artículo" : "artículos"} ·{" "}
                        {formatOrderDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium tabular-nums text-[var(--tpd-text)]">
                        {formatUSD(order.totalCents)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-auto border-t border-[var(--tpd-border)] pt-4">
            <Link
              href="/admin/pedidos"
              className="btn-nike-outline inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2 text-sm"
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
