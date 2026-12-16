"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatUSD, STANDARD_SHIPPING_CENTS } from "@/lib/format";

const FREE_SHIPPING_THRESHOLD_CENTS = 10000; // ENVIOGRATIS requires > $100.00 USD

export function CartPageClient() {
  const {
    items,
    hydrated,
    itemCount,
    subtotalCents,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const shippingCents = subtotalCents > 0 ? STANDARD_SHIPPING_CENTS : 0;
  const estimatedTotalCents = subtotalCents + shippingCents;
  const qualifiesForFreeShippingCoupon =
    subtotalCents > FREE_SHIPPING_THRESHOLD_CENTS;
  const amountNeededForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS + 1 - subtotalCents
  );
  const progressPercent = Math.min(
    100,
    Math.round((subtotalCents / (FREE_SHIPPING_THRESHOLD_CENTS + 1)) * 100)
  );

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#080808]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="h-9 w-56 animate-pulse rounded-lg bg-white/10" />
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="h-32 animate-pulse rounded-2xl bg-[#141414]" />
              <div className="h-32 animate-pulse rounded-2xl bg-[#141414]" />
            </div>
            <div className="h-72 animate-pulse rounded-2xl bg-[#111111] lg:col-span-4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808]">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
              Resumen de compra
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Tu bolsa{" "}
              <span className="font-normal text-neutral-500">
                ({itemCount})
              </span>
            </h1>
          </div>

          {items.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/[0.12] px-4 py-2 text-xs font-medium text-neutral-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Vaciar bolsa
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111111] px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/[0.12] bg-[#181818]">
              <ShoppingBag
                className="h-7 w-7 text-neutral-400"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-5 text-2xl font-medium tracking-tight text-white">
              Tu bolsa está vacía
            </h2>
            <p className="mt-2 max-w-md text-sm text-neutral-400">
              Agrega tus prendas deportivas favoritas desde nuestra tienda para
              comenzar tu pedido.
            </p>
            <Link
              href="/tienda"
              className="btn-nike mt-7 inline-flex min-h-[48px] items-center gap-2 px-7 py-3 text-sm"
            >
              Explorar tienda
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Line items */}
            <div className="space-y-4 lg:col-span-8">
              <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {items.map((item) => {
                  const atMaxStock = item.quantity >= item.maxStock;
                  const lowStock = item.maxStock <= 3;

                  return (
                    <li
                      key={item.variantId}
                      className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start"
                    >
                      <Link
                        href={`/producto/${item.productSlug}`}
                        className="relative h-32 w-28 shrink-0 overflow-hidden rounded-lg bg-[#141414]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <Link
                              href={`/producto/${item.productSlug}`}
                              className="text-base font-medium text-white underline-offset-4 hover:underline"
                            >
                              {item.productName}
                            </Link>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-neutral-400">
                              <span>
                                Talla{" "}
                                <strong className="font-medium text-neutral-200">
                                  {item.size}
                                </strong>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatUSD(item.priceCents)} c/u</span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                  atMaxStock || lowStock
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "bg-white/[0.06] text-neutral-300"
                                }`}
                              >
                                {atMaxStock
                                  ? `Máx. disponible (${item.maxStock})`
                                  : `Stock: ${item.maxStock}`}
                              </span>
                            </div>
                          </div>

                          <p className="shrink-0 text-base font-medium tabular-nums text-white">
                            {formatUSD(item.priceCents * item.quantity)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-full border border-white/[0.12] bg-[#141414]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.variantId,
                                  item.quantity - 1
                                )
                              }
                              disabled={item.quantity <= 1}
                              aria-label={`Disminuir cantidad de ${item.productName}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[2.25rem] text-center text-sm font-medium tabular-nums text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.variantId,
                                  item.quantity + 1
                                )
                              }
                              disabled={atMaxStock}
                              aria-label={`Aumentar cantidad de ${item.productName}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label={`Eliminar ${item.productName} talla ${item.size}`}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-2">
                <Link
                  href="/tienda"
                  className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Seguir comprando en la tienda
                </Link>
              </div>
            </div>

            {/* Summary panel */}
            <aside className="sticky top-24 space-y-5 rounded-2xl border border-white/[0.08] bg-[#111111] p-6 lg:col-span-4">
              <h2 className="text-xl font-medium tracking-tight text-white">
                Resumen del pedido
              </h2>

              {/* Free shipping coupon hint */}
              <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4">
                <div className="flex items-start gap-2.5 text-xs text-neutral-300">
                  {qualifiesForFreeShippingCoupon ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Truck
                      className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400"
                      aria-hidden="true"
                    />
                  )}
                  {qualifiesForFreeShippingCoupon ? (
                    <p>
                      Tu pedido supera los $100.00 USD. Aplica{" "}
                      <code className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono font-semibold text-emerald-300">
                        ENVIOGRATIS
                      </code>{" "}
                      en el checkout.
                    </p>
                  ) : (
                    <p>
                      Agrega{" "}
                      <strong className="font-semibold text-white">
                        {formatUSD(amountNeededForFreeShipping)}
                      </strong>{" "}
                      más para desbloquear el cupón{" "}
                      <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-white">
                        ENVIOGRATIS
                      </code>
                      .
                    </p>
                  )}
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      qualifiesForFreeShippingCoupon
                        ? "bg-emerald-400"
                        : "bg-white"
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <dl className="space-y-3 border-b border-white/[0.08] pb-4 text-sm">
                <div className="flex items-center justify-between text-neutral-400">
                  <dt>Subtotal ({itemCount} artículos)</dt>
                  <dd className="font-medium tabular-nums text-white">
                    {formatUSD(subtotalCents)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-neutral-400">
                  <dt>Envío estándar</dt>
                  <dd className="font-medium tabular-nums text-white">
                    {formatUSD(shippingCents)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-neutral-300">
                  Total estimado
                </span>
                <span className="text-2xl font-semibold tabular-nums text-white">
                  {formatUSD(estimatedTotalCents)}
                </span>
              </div>

              <p className="text-xs text-neutral-500">
                Podrás ingresar tus cupones de descuento (
                <code className="font-mono text-neutral-300">BIENVENIDA10</code>{" "}
                o{" "}
                <code className="font-mono text-neutral-300">ENVIOGRATIS</code>)
                en el siguiente paso.
              </p>

              <div className="space-y-2.5 pt-1">
                <Link
                  href="/checkout"
                  className="btn-nike flex min-h-[52px] w-full items-center justify-center gap-2 px-5 py-3.5 text-sm"
                >
                  Continuar al checkout
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/tienda"
                  className="btn-nike-outline flex min-h-[46px] w-full items-center justify-center px-4 py-2.5 text-sm"
                >
                  Seguir comprando
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
