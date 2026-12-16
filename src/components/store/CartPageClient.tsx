"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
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
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white/10" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="h-32 animate-pulse rounded-2xl bg-[#141720]" />
            <div className="h-32 animate-pulse rounded-2xl bg-[#141720]" />
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-[#141720] lg:col-span-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6FF00]">
            Resumen de compra
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl">
            Tu carrito{" "}
            <span className="text-white/45">({itemCount})</span>
          </h1>
        </div>

        {items.length > 0 ? (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white/70 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Vaciar carrito
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#101218] px-6 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#141720]">
            <ShoppingBag className="h-7 w-7 text-white/40" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-3xl font-bold uppercase tracking-wide text-white">
            Tu carrito está vacío
          </h2>
          <p className="mt-2 max-w-md text-sm text-white/60">
            Agrega tus prendas deportivas favoritas desde nuestra tienda para comenzar tu pedido.
          </p>
          <Link
            href="/tienda"
            className="btn-volt mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-3 text-sm uppercase tracking-wider"
          >
            Explorar tienda
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Line items */}
          <div className="space-y-4 lg:col-span-8">
            <ul className="space-y-4">
              {items.map((item) => {
                const atMaxStock = item.quantity >= item.maxStock;
                const lowStock = item.maxStock <= 3;

                return (
                  <li
                    key={item.variantId}
                    className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141720] p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <Link
                      href={`/producto/${item.productSlug}`}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0A0C12]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/producto/${item.productSlug}`}
                            className="font-display text-2xl font-bold uppercase tracking-wide text-white transition-colors hover:text-[#C6FF00]"
                          >
                            {item.productName}
                          </Link>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono font-semibold text-white/90">
                              Talla {item.size}
                            </span>
                            <span className="text-white/60">
                              {formatUSD(item.priceCents)} c/u
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                atMaxStock || lowStock
                                  ? "bg-amber-500/15 text-amber-300"
                                  : "bg-[#C6FF00]/10 text-[#C6FF00]"
                              }`}
                            >
                              {atMaxStock
                                ? `Máx. disponible (${item.maxStock})`
                                : `Stock: ${item.maxStock}`}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Eliminar ${item.productName} talla ${item.size}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/55 transition-colors hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#0D0F15]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label={`Disminuir cantidad de ${item.productName}`}
                            className="inline-flex h-10 w-10 items-center justify-center text-white/80 transition-colors hover:text-[#C6FF00] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="min-w-[2.5rem] text-center text-sm font-bold tabular-nums text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            disabled={atMaxStock}
                            aria-label={`Aumentar cantidad de ${item.productName}`}
                            className="inline-flex h-10 w-10 items-center justify-center text-white/80 transition-colors hover:text-[#C6FF00] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="font-display text-2xl font-extrabold tabular-nums text-white">
                          {formatUSD(item.priceCents * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-2">
              <Link
                href="/tienda"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors hover:text-[#C6FF00]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Seguir comprando en la tienda
              </Link>
            </div>
          </div>

          {/* Summary panel */}
          <aside className="sticky top-24 space-y-5 rounded-2xl border border-white/10 bg-[#101218] p-6 shadow-xl lg:col-span-4">
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              Resumen del pedido
            </h2>

            {/* Free shipping coupon hint */}
            <div className="rounded-xl border border-white/10 bg-[#141720] p-4">
              <div className="flex items-start gap-2 text-xs text-white/85">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF00]"
                  aria-hidden="true"
                />
                {qualifiesForFreeShippingCoupon ? (
                  <p>
                    ¡Excelente! Tu pedido supera los $100.00 USD. Aplica{" "}
                    <code className="rounded bg-[#C6FF00]/15 px-1.5 py-0.5 font-mono font-bold text-[#C6FF00]">
                      ENVIOGRATIS
                    </code>{" "}
                    en el checkout.
                  </p>
                ) : (
                  <p>
                    Agrega{" "}
                    <strong className="text-[#C6FF00]">
                      {formatUSD(amountNeededForFreeShipping)}
                    </strong>{" "}
                    más para desbloquear el cupón{" "}
                    <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-white">
                      ENVIOGRATIS
                    </code>
                    .
                  </p>
                )}
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#C6FF00] transition-[width] duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <dl className="space-y-3 border-b border-white/10 pb-4 text-sm">
              <div className="flex items-center justify-between text-white/75">
                <dt>Subtotal ({itemCount} artículos)</dt>
                <dd className="font-semibold tabular-nums text-white">
                  {formatUSD(subtotalCents)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/75">
                <dt>Envío estándar</dt>
                <dd className="font-semibold tabular-nums text-white">
                  {formatUSD(shippingCents)}
                </dd>
              </div>
            </dl>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold uppercase tracking-wider text-white/80">
                Total estimado
              </span>
              <span className="font-display text-3xl font-extrabold tabular-nums text-white">
                {formatUSD(estimatedTotalCents)}
              </span>
            </div>

            <p className="text-xs text-white/50">
              Podrás ingresar tus cupones de descuento ({" "}
              <code className="font-mono text-white/75">BIENVENIDA10</code> o{" "}
              <code className="font-mono text-white/75">ENVIOGRATIS</code>) en
              el siguiente paso.
            </p>

            <div className="space-y-2.5 pt-1">
              <Link
                href="/checkout"
                className="btn-volt flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm uppercase tracking-wider"
              >
                Finalizar compra
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tienda"
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white/85 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                Seguir comprando
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
