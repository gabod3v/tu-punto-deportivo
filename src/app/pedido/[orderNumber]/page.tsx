import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Package,
  Tag,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { mapOrder } from "@/modules/db/mappers";
import {
  formatOrderDate,
  formatUSD,
  ORDER_STATUS_META,
} from "@/lib/format";

export const dynamic = "force-dynamic";

interface OrderConfirmationPageProps {
  params: Promise<{ orderNumber: string }>;
}

export async function generateMetadata({
  params,
}: OrderConfirmationPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Pedido ${orderNumber}`,
    description: `Confirmación y detalle del pedido ${orderNumber} en Tu Punto Deportivo.`,
  };
}

export default async function OrderConfirmationPage({
  params,
}: OrderConfirmationPageProps) {
  const { orderNumber } = await params;

  const rawOrder = await prisma.pedido.findUnique({
    where: { numeroPedido: orderNumber },
    include: { items: true },
  });

  if (!rawOrder) {
    notFound();
  }

  const order = mapOrder(rawOrder);

  const statusMeta = ORDER_STATUS_META[order.status] ?? {
    label: order.status,
    badgeClass: "bg-white/10 text-white border border-white/20",
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Confirmation hero banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#C6FF00]/30 bg-[#101218] p-7 text-center shadow-2xl sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(198, 255, 0, 0.25), transparent 65%)",
          }}
        />

        <div className="relative flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00] shadow-[0_0_32px_rgba(198,255,0,0.22)]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.24em] text-[#C6FF00]">
            Pedido confirmado
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl">
            ¡Gracias por tu compra!
          </h1>
          <p className="mt-2 max-w-lg text-sm text-white/70 sm:text-base">
            Registramos tu pedido y reservamos tu stock correctamente. Recibirás el seguimiento en{" "}
            <strong className="text-white">{order.customerEmail}</strong>.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="rounded-xl border border-white/15 bg-[#141720] px-4 py-2.5">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-white/50">
                Número de pedido
              </span>
              <span className="font-mono text-lg font-bold tracking-wider text-[#C6FF00]">
                {order.orderNumber}
              </span>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#141720] px-4 py-2.5">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-white/50">
                Estado actual
              </span>
              <span
                className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#141720] px-4 py-2.5">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-white/50">
                Fecha
              </span>
              <span className="mt-1 block text-sm font-semibold text-white">
                {formatOrderDate(order.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Details grid */}
      <div className="mt-8 grid gap-6 md:grid-cols-12">
        {/* Items */}
        <section className="rounded-2xl border border-white/10 bg-[#101218] p-6 md:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold uppercase tracking-wide text-white">
            <Package className="h-5 w-5 text-[#C6FF00]" aria-hidden="true" />
            Artículos del pedido
          </h2>

          <ul className="mt-5 space-y-3.5">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#141720] p-3.5"
              >
                <div className="h-18 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0A0C12]">
                  {item.productImage ? (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/producto/${item.productSlug}`}
                    className="block truncate text-sm font-semibold text-white transition-colors hover:text-[#C6FF00]"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-1 text-xs text-white/60">
                    Talla{" "}
                    <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-white/90">
                      {item.size}
                    </span>{" "}
                    · {item.quantity} × {formatUSD(item.unitPriceCents)}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-bold tabular-nums text-white">
                  {formatUSD(item.unitPriceCents * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          {/* Totals */}
          <dl className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm">
            <div className="flex items-center justify-between text-white/75">
              <dt>Subtotal</dt>
              <dd className="font-semibold tabular-nums text-white">
                {formatUSD(order.subtotalCents)}
              </dd>
            </div>

            {order.discountCents > 0 ? (
              <div className="flex items-center justify-between text-[#C6FF00]">
                <dt className="inline-flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  Descuento
                  {order.couponCode ? (
                    <code className="rounded bg-[#C6FF00]/15 px-1.5 py-0.5 font-mono text-xs">
                      {order.couponCode}
                    </code>
                  ) : null}
                </dt>
                <dd className="font-semibold tabular-nums">
                  -{formatUSD(order.discountCents)}
                </dd>
              </div>
            ) : order.couponCode ? (
              <div className="flex items-center justify-between text-[#C6FF00]">
                <dt className="inline-flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  Cupón aplicado
                </dt>
                <dd>
                  <code className="rounded bg-[#C6FF00]/15 px-1.5 py-0.5 font-mono text-xs font-bold">
                    {order.couponCode}
                  </code>
                </dd>
              </div>
            ) : null}

            <div className="flex items-center justify-between text-white/75">
              <dt>Envío</dt>
              <dd
                className={`font-semibold tabular-nums ${
                  order.shippingCents === 0 ? "text-[#C6FF00]" : "text-white"
                }`}
              >
                {order.shippingCents === 0
                  ? "Gratis"
                  : formatUSD(order.shippingCents)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
              <dt className="text-sm font-bold uppercase tracking-wider text-white">
                Total pagado
              </dt>
              <dd className="font-display text-3xl font-extrabold tabular-nums text-[#C6FF00]">
                {formatUSD(order.totalCents)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Shipping & customer details */}
        <section className="space-y-5 rounded-2xl border border-white/10 bg-[#101218] p-6 md:col-span-5">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold uppercase tracking-wide text-white">
              <MapPin className="h-5 w-5 text-[#C6FF00]" aria-hidden="true" />
              Datos de entrega
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/45">
                  Destinatario
                </dt>
                <dd className="mt-0.5 font-medium text-white">
                  {order.customerName}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/45">
                  Correo electrónico
                </dt>
                <dd className="mt-0.5 text-white/85">{order.customerEmail}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/45">
                  Teléfono
                </dt>
                <dd className="mt-0.5 text-white/85">{order.customerPhone}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/45">
                  Dirección
                </dt>
                <dd className="mt-0.5 text-white/85">
                  {order.shippingAddress}
                  <br />
                  {order.shippingCity}
                  {order.shippingPostal ? `, ${order.shippingPostal}` : ""}
                  <br />
                  {order.shippingCountry}
                </dd>
              </div>
              {order.notes ? (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-white/45">
                    Notas de entrega
                  </dt>
                  <dd className="mt-0.5 rounded-lg border border-white/10 bg-[#141720] p-2.5 text-xs text-white/80">
                    {order.notes}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="space-y-2.5 border-t border-white/10 pt-5">
            <Link
              href="/cuenta"
              className="btn-volt flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm uppercase tracking-wider"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              Ver mis pedidos
            </Link>
            <Link
              href="/tienda"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white/85 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              Seguir comprando
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
