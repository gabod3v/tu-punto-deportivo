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
    <div className="min-h-screen bg-[#080808]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Monochrome Editorial Confirmation Banner */}
        <section className="rounded-3xl border border-white/[0.1] bg-[#111111] p-7 text-center sm:p-10">
          <div className="flex flex-col items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>

            <p className="mt-5 text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
              Pedido confirmado
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Gracias por tu compra
            </h1>
            <p className="mt-2.5 max-w-lg text-sm text-neutral-400 sm:text-base">
              Registramos tu pedido y reservamos tu stock correctamente.
              Recibirás el seguimiento en{" "}
              <strong className="font-medium text-white">
                {order.customerEmail}
              </strong>
              .
            </p>

            <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.08] bg-[#141414] px-4 py-3">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Número de pedido
                </span>
                <span className="mt-1 block font-mono text-base font-semibold tracking-wider text-white">
                  {order.orderNumber}
                </span>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#141414] px-4 py-3">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Estado actual
                </span>
                <span
                  className={`mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                >
                  {statusMeta.label}
                </span>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#141414] px-4 py-3">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Fecha
                </span>
                <span className="mt-1 block text-sm font-medium text-white">
                  {formatOrderDate(order.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Details grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-12">
          {/* Items */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111111] p-6 md:col-span-7">
            <h2 className="flex items-center gap-2 text-lg font-medium tracking-tight text-white">
              <Package
                className="h-4.5 w-4.5 text-neutral-400"
                aria-hidden="true"
              />
              Artículos del pedido
            </h2>

            <ul className="mt-5 space-y-3">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3.5 rounded-xl border border-white/[0.08] bg-[#141414] p-3.5"
                >
                  <div className="h-18 w-14 shrink-0 overflow-hidden rounded-lg bg-[#181818]">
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
                      className="block truncate text-sm font-medium text-white underline-offset-4 hover:underline"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-1 text-xs text-neutral-400">
                      Talla{" "}
                      <span className="font-mono text-neutral-200">
                        {item.size}
                      </span>{" "}
                      · {item.quantity} × {formatUSD(item.unitPriceCents)}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-medium tabular-nums text-white">
                    {formatUSD(item.unitPriceCents * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Totals */}
            <dl className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm">
              <div className="flex items-center justify-between text-neutral-400">
                <dt>Subtotal</dt>
                <dd className="font-medium tabular-nums text-white">
                  {formatUSD(order.subtotalCents)}
                </dd>
              </div>

              {order.discountCents > 0 ? (
                <div className="flex items-center justify-between text-emerald-300">
                  <dt className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    Descuento
                    {order.couponCode ? (
                      <code className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs">
                        {order.couponCode}
                      </code>
                    ) : null}
                  </dt>
                  <dd className="font-medium tabular-nums">
                    -{formatUSD(order.discountCents)}
                  </dd>
                </div>
              ) : order.couponCode ? (
                <div className="flex items-center justify-between text-emerald-300">
                  <dt className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    Cupón aplicado
                  </dt>
                  <dd>
                    <code className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-medium">
                      {order.couponCode}
                    </code>
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between text-neutral-400">
                <dt>Envío</dt>
                <dd
                  className={`font-medium tabular-nums ${
                    order.shippingCents === 0
                      ? "text-emerald-300"
                      : "text-white"
                  }`}
                >
                  {order.shippingCents === 0
                    ? "Gratis"
                    : formatUSD(order.shippingCents)}
                </dd>
              </div>

              <div className="flex items-baseline justify-between border-t border-white/[0.08] pt-4">
                <dt className="text-sm font-medium text-neutral-300">
                  Total pagado
                </dt>
                <dd className="text-2xl font-semibold tabular-nums text-white">
                  {formatUSD(order.totalCents)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Shipping & customer details */}
          <section className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111111] p-6 md:col-span-5">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-medium tracking-tight text-white">
                <MapPin
                  className="h-4.5 w-4.5 text-neutral-400"
                  aria-hidden="true"
                />
                Datos de entrega
              </h2>

              <dl className="mt-4 space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs text-neutral-500">Destinatario</dt>
                  <dd className="mt-0.5 font-medium text-white">
                    {order.customerName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">
                    Correo electrónico
                  </dt>
                  <dd className="mt-0.5 text-neutral-300">
                    {order.customerEmail}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Teléfono</dt>
                  <dd className="mt-0.5 text-neutral-300">
                    {order.customerPhone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Dirección</dt>
                  <dd className="mt-0.5 text-neutral-300">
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
                    <dt className="text-xs text-neutral-500">
                      Notas de entrega
                    </dt>
                    <dd className="mt-1 rounded-xl border border-white/[0.08] bg-[#141414] p-3 text-xs text-neutral-300">
                      {order.notes}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
              <Link
                href="/cuenta"
                className="btn-nike flex min-h-[48px] w-full items-center justify-center gap-2 px-5 py-3 text-sm"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Ver mis pedidos
              </Link>
              <Link
                href="/tienda"
                className="btn-nike-outline flex min-h-[46px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
              >
                Seguir comprando
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
