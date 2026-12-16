import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Mail,
  Package,
  ShieldCheck,
  ShoppingBag,
  Tag,
  User,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapOrder } from "@/modules/db/mappers";
import {
  formatOrderDate,
  formatUSD,
  ORDER_STATUS_META,
} from "@/lib/format";
import { AccountLogoutButton } from "@/components/store/AccountLogoutButton";
import { AccountBenefits } from "@/components/store/AccountBenefits";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mi cuenta",
  description:
    "Consulta tu perfil y el historial completo de tus pedidos en Tu Punto Deportivo.",
};

export default async function AccountPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?redirect=/cuenta");
  }

  const [rawUser, rawOrders] = await Promise.all([
    prisma.usuario.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        creadoEn: true,
      },
    }),
    prisma.pedido.findMany({
      where: { usuarioId: session.userId },
      include: { items: true },
      orderBy: { creadoEn: "desc" },
    }),
  ]);

  if (!rawUser) {
    redirect("/login?redirect=/cuenta");
  }

  const user = {
    id: rawUser.id,
    name: rawUser.nombre,
    email: rawUser.correo,
    role: rawUser.rol,
    createdAt: rawUser.creadoEn,
  };
  const orders = rawOrders.map(mapOrder);

  const isAdmin = session.role === "ADMIN" || user.role === "ADMIN";
  const totalSpentCents = orders.reduce((sum, o) => sum + o.totalCents, 0);

  return (
    <div className="min-h-screen bg-[#080808]">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="border-b border-white/[0.08] pb-6">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
            Perfil de miembro
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Mi cuenta
          </h1>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Profile sidebar card */}
          <aside className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111111] p-6 lg:col-span-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-[#181818] text-white">
                <User className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    isAdmin
                      ? "border border-white/25 bg-white/10 text-white"
                      : "border border-white/[0.1] bg-white/[0.04] text-neutral-300"
                  }`}
                >
                  {isAdmin ? (
                    <>
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Administrador
                    </>
                  ) : (
                    "Miembro"
                  )}
                </span>
                <h2 className="mt-1 truncate text-xl font-medium tracking-tight text-white">
                  {user.name}
                </h2>
              </div>
            </div>

            <dl className="space-y-3 border-y border-white/[0.08] py-4 text-sm">
              <div className="flex items-center gap-2.5 text-neutral-300">
                <Mail
                  className="h-4 w-4 shrink-0 text-neutral-500"
                  aria-hidden="true"
                />
                <dt className="sr-only">Correo electrónico</dt>
                <dd className="truncate">{user.email}</dd>
              </div>
              <div className="flex items-center gap-2.5 text-neutral-300">
                <Calendar
                  className="h-4 w-4 shrink-0 text-neutral-500"
                  aria-hidden="true"
                />
                <dt className="sr-only">Miembro desde</dt>
                <dd>Miembro desde {formatOrderDate(user.createdAt)}</dd>
              </div>
            </dl>

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                  Pedidos
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-white">
                  {orders.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                  Total compras
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-white">
                  {formatUSD(totalSpentCents)}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="btn-nike flex min-h-[48px] w-full items-center justify-center gap-2 px-4 py-3 text-sm"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Panel de administración
                </Link>
              ) : null}

              <Link
                href="/tienda"
                className="btn-nike-outline flex min-h-[46px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Explorar tienda
              </Link>

              <AccountLogoutButton />
            </div>
          </aside>

          {/* Right column: Customer Benefits (CUSTOMER only) + Order history */}
          <div className="space-y-8 lg:col-span-8">
            {!isAdmin ? <AccountBenefits /> : null}

            <section
              aria-labelledby="order-history-heading"
              className="space-y-5"
            >
            <div className="flex items-center justify-between">
              <h2
                id="order-history-heading"
                className="flex items-center gap-2.5 text-2xl font-medium tracking-tight text-white"
              >
                <Package
                  className="h-5 w-5 text-neutral-400"
                  aria-hidden="true"
                />
                Historial de pedidos
              </h2>
              <span className="rounded-full border border-white/[0.08] bg-[#141414] px-3 py-1 text-xs font-medium text-neutral-400">
                {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111111] px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.12] bg-[#181818]">
                  <Package
                    className="h-6 w-6 text-neutral-400"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 text-xl font-medium tracking-tight text-white">
                  Todavía no tienes pedidos
                </h3>
                <p className="mt-2 max-w-md text-sm text-neutral-400">
                  Cuando realices tu primera compra con tu cuenta iniciada,
                  podrás hacer seguimiento de cada envío desde aquí.
                </p>
                <Link
                  href="/tienda"
                  className="btn-nike mt-6 inline-flex min-h-[48px] items-center gap-2 px-7 py-3 text-sm"
                >
                  Ir a la tienda
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="space-y-4">
                {orders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status] ?? {
                    label: order.status,
                    badgeClass: "bg-white/10 text-white border border-white/20",
                  };
                  const totalUnits = order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  );

                  return (
                    <li
                      key={order.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 transition-colors hover:border-white/[0.18] sm:p-6"
                    >
                      {/* Top row */}
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                              href={`/pedido/${encodeURIComponent(order.orderNumber)}`}
                              className="font-mono text-base font-semibold tracking-wider text-white underline-offset-4 hover:underline"
                            >
                              {order.orderNumber}
                            </Link>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                            {order.couponCode ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                                <Tag className="h-3 w-3" aria-hidden="true" />
                                {order.couponCode}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1.5 text-xs text-neutral-500">
                            {formatOrderDate(order.createdAt)} · {totalUnits}{" "}
                            {totalUnits === 1 ? "artículo" : "artículos"} ·{" "}
                            {order.shippingCity}, {order.shippingCountry}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                            Total
                          </p>
                          <p className="text-xl font-semibold tabular-nums text-white">
                            {formatUSD(order.totalCents)}
                          </p>
                        </div>
                      </div>

                      {/* Items preview */}
                      <ul className="mt-4 space-y-2.5">
                        {order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-[#141414]">
                                {item.productImage ? (
                                  <img
                                    src={item.productImage}
                                    alt={item.productName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : null}
                              </div>
                              <div className="min-w-0">
                                <Link
                                  href={`/producto/${item.productSlug}`}
                                  className="block truncate font-medium text-white underline-offset-4 hover:underline"
                                >
                                  {item.productName}
                                </Link>
                                <p className="text-xs text-neutral-400">
                                  Talla{" "}
                                  <span className="font-mono text-neutral-200">
                                    {item.size}
                                  </span>{" "}
                                  · Cant. {item.quantity}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 text-xs font-medium tabular-nums text-neutral-300">
                              {formatUSD(item.unitPriceCents * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* Footer row */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-400">
                          <span>Subtotal: {formatUSD(order.subtotalCents)}</span>
                          {order.discountCents > 0 ? (
                            <span className="text-emerald-300">
                              Descuento: -{formatUSD(order.discountCents)}
                            </span>
                          ) : null}
                          <span>
                            Envío:{" "}
                            {order.shippingCents === 0
                              ? "Gratis"
                              : formatUSD(order.shippingCents)}
                          </span>
                        </div>

                        <Link
                          href={`/pedido/${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-1.5 font-medium text-white underline-offset-4 transition-colors hover:text-neutral-300 hover:underline"
                        >
                          Ver detalle del pedido
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
