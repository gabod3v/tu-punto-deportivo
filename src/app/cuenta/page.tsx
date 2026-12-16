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

  const isAdmin = user.role === "ADMIN";
  const totalSpentCents = orders.reduce((sum, o) => sum + o.totalCents, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6FF00]">
          Panel personal
        </p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl">
          Mi cuenta
        </h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Profile sidebar card */}
        <aside className="space-y-5 rounded-2xl border border-white/10 bg-[#101218] p-6 shadow-xl lg:col-span-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#C6FF00]/35 bg-[#C6FF00]/15 text-[#C6FF00]">
              <User className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                  isAdmin
                    ? "border border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]"
                    : "border border-white/15 bg-white/5 text-white/75"
                }`}
              >
                {isAdmin ? (
                  <>
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    Administrador
                  </>
                ) : (
                  "Cliente"
                )}
              </span>
              <h2 className="mt-1 truncate font-display text-2xl font-bold uppercase tracking-wide text-white">
                {user.name}
              </h2>
            </div>
          </div>

          <dl className="space-y-3 border-y border-white/10 py-4 text-sm">
            <div className="flex items-center gap-2.5 text-white/75">
              <Mail className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <dt className="sr-only">Correo electrónico</dt>
              <dd className="truncate">{user.email}</dd>
            </div>
            <div className="flex items-center gap-2.5 text-white/75">
              <Calendar
                className="h-4 w-4 shrink-0 text-[#C6FF00]"
                aria-hidden="true"
              />
              <dt className="sr-only">Miembro desde</dt>
              <dd>Miembro desde {formatOrderDate(user.createdAt)}</dd>
            </div>
          </dl>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#141720] p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-white/50">
                Pedidos
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-white">
                {orders.length}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#141720] p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-white/50">
                Total compras
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#C6FF00]">
                {formatUSD(totalSpentCents)}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {isAdmin ? (
              <Link
                href="/admin"
                className="btn-volt flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs uppercase tracking-wider"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Ir al panel de administración
              </Link>
            ) : null}

            <Link
              href="/tienda"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white/85 transition-colors hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Explorar tienda
            </Link>

            <AccountLogoutButton />
          </div>
        </aside>

        {/* Order history */}
        <section
          aria-labelledby="order-history-heading"
          className="space-y-5 lg:col-span-8"
        >
          <div className="flex items-center justify-between">
            <h2
              id="order-history-heading"
              className="flex items-center gap-2.5 font-display text-3xl font-bold uppercase tracking-wide text-white"
            >
              <Package className="h-6 w-6 text-[#C6FF00]" aria-hidden="true" />
              Historial de pedidos
            </h2>
            <span className="rounded-full border border-white/10 bg-[#141720] px-3 py-1 text-xs font-semibold text-white/75">
              {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#101218] px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#141720]">
                <Package className="h-6 w-6 text-white/40" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-white">
                Todavía no tienes pedidos
              </h3>
              <p className="mt-2 max-w-md text-sm text-white/60">
                Cuando realices tu primera compra con tu cuenta iniciada, podrás hacer seguimiento de cada envío desde aquí.
              </p>
              <Link
                href="/tienda"
                className="btn-volt mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-3 text-sm uppercase tracking-wider"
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
                    className="rounded-2xl border border-white/10 bg-[#141720] p-5 transition-colors hover:border-white/20 sm:p-6"
                  >
                    {/* Top row */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Link
                            href={`/pedido/${encodeURIComponent(order.orderNumber)}`}
                            className="font-mono text-base font-bold tracking-wider text-[#C6FF00] transition-colors hover:text-[#d6ff47]"
                          >
                            {order.orderNumber}
                          </Link>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          {order.couponCode ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C6FF00]">
                              <Tag className="h-3 w-3" aria-hidden="true" />
                              {order.couponCode}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1.5 text-xs text-white/55">
                          {formatOrderDate(order.createdAt)} · {totalUnits}{" "}
                          {totalUnits === 1 ? "artículo" : "artículos"} ·{" "}
                          {order.shippingCity}, {order.shippingCountry}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] uppercase tracking-wider text-white/45">
                          Total
                        </p>
                        <p className="font-display text-2xl font-extrabold tabular-nums text-white">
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
                            <div className="h-11 w-9 shrink-0 overflow-hidden rounded-md border border-white/10 bg-[#0A0C12]">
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
                                className="block truncate font-medium text-white transition-colors hover:text-[#C6FF00]"
                              >
                                {item.productName}
                              </Link>
                              <p className="text-xs text-white/55">
                                Talla{" "}
                                <span className="font-mono text-white/80">
                                  {item.size}
                                </span>{" "}
                                · Cant. {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 text-xs font-semibold tabular-nums text-white/80">
                            {formatUSD(item.unitPriceCents * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Footer row */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-white/60">
                        <span>Subtotal: {formatUSD(order.subtotalCents)}</span>
                        {order.discountCents > 0 ? (
                          <span className="text-[#C6FF00]">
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
                        className="inline-flex items-center gap-1.5 font-semibold text-[#C6FF00] transition-colors hover:text-[#d6ff47]"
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
  );
}
