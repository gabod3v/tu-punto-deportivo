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
      <div className="min-h-screen bg-[var(--tpd-bg)]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="h-9 w-56 animate-pulse rounded-[2px] bg-[var(--tpd-tile)]" />
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="h-32 animate-pulse rounded-[2px] bg-[var(--tpd-surface)]" />
              <div className="h-32 animate-pulse rounded-[2px] bg-[var(--tpd-surface)]" />
            </div>
            <div className="h-72 animate-pulse rounded-[2px] bg-[var(--tpd-surface)] lg:col-span-4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--tpd-bg)]">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--tpd-border)] pb-6">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--brand-secondary-text)" }}
            >
              Resumen de compra
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[var(--tpd-text)] sm:text-4xl">
              Tu bolsa{" "}
              <span className="font-normal text-[var(--tpd-text-subtle)]">
                ({itemCount})
              </span>
            </h1>
          </div>

          {items.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[var(--tpd-border-strong)] px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--tpd-text-muted)] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Vaciar bolsa
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)]">
              <ShoppingBag
                className="h-7 w-7 text-[var(--tpd-text-muted)]"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-5 text-2xl font-medium tracking-tight text-[var(--tpd-text)]">
              Tu bolsa está vacía
            </h2>
            <p className="mt-2 max-w-md text-sm text-[var(--tpd-text-muted)]">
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
              <ul className="divide-y divide-[var(--tpd-border)] border-y border-[var(--tpd-border)]">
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
                        className="relative h-32 w-28 shrink-0 overflow-hidden rounded-[2px] bg-[#0F1115] ring-1 ring-[var(--tpd-border)]"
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
                              className="text-base font-bold text-[var(--tpd-text)] underline-offset-4 hover:underline"
                            >
                              {item.productName}
                            </Link>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-[var(--tpd-text-muted)]">
                              <span>
                                Talla{" "}
                                <strong className="font-bold text-[var(--tpd-text)]">
                                  {item.size}
                                </strong>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatUSD(item.priceCents)} c/u</span>
                              <span
                                className={`rounded-[2px] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                                  atMaxStock || lowStock
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "border border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)]"
                                }`}
                              >
                                {atMaxStock
                                  ? `Máx. disponible (${item.maxStock})`
                                  : `Stock: ${item.maxStock}`}
                              </span>
                            </div>
                          </div>

                          <p className="shrink-0 text-base font-bold tabular-nums text-[var(--tpd-text)]">
                            {formatUSD(item.priceCents * item.quantity)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)]">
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
                              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[2.25rem] text-center text-sm font-bold tabular-nums text-[var(--tpd-text)]">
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
                              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label={`Eliminar ${item.productName} talla ${item.size}`}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] text-[var(--tpd-text-subtle)] transition-colors hover:bg-rose-500/15 hover:text-rose-300"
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
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Seguir comprando en la tienda
                </Link>
              </div>
            </div>

            {/* Summary panel */}
            <aside className="sticky top-24 space-y-5 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6 lg:col-span-4">
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                Resumen del pedido
              </h2>

              {/* Free shipping coupon hint */}
              <div className="rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4">
                <div className="flex items-start gap-2.5 text-xs text-[var(--tpd-text-muted)]">
                  {qualifiesForFreeShippingCoupon ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Truck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tpd-text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  {qualifiesForFreeShippingCoupon ? (
                    <p>
                      Tu pedido supera los $100.00 USD. Aplica{" "}
                      <code className="rounded-[2px] bg-emerald-500/15 px-1.5 py-0.5 font-mono font-semibold text-emerald-300">
                        ENVIOGRATIS
                      </code>{" "}
                      en el checkout.
                    </p>
                  ) : (
                    <p>
                      Agrega{" "}
                      <strong className="font-semibold text-[var(--tpd-text)]">
                        {formatUSD(amountNeededForFreeShipping)}
                      </strong>{" "}
                      más para desbloquear el cupón{" "}
                      <code
                        className="rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-1.5 py-0.5 font-mono font-semibold"
                        style={{ color: "var(--brand-secondary-text)" }}
                      >
                        ENVIOGRATIS
                      </code>
                      .
                    </p>
                  )}
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-[2px] bg-[var(--tpd-border)]">
                  <div
                    className="h-full rounded-[2px] transition-[width] duration-300"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor:
                        "var(--brand-secondary, var(--brand-accent))",
                    }}
                  />
                </div>
              </div>

              <dl className="space-y-3 border-b border-[var(--tpd-border)] pb-4 text-sm">
                <div className="flex items-center justify-between text-[var(--tpd-text-muted)]">
                  <dt>Subtotal ({itemCount} artículos)</dt>
                  <dd className="font-medium tabular-nums text-[var(--tpd-text)]">
                    {formatUSD(subtotalCents)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-[var(--tpd-text-muted)]">
                  <dt>Envío estándar</dt>
                  <dd className="font-medium tabular-nums text-[var(--tpd-text)]">
                    {formatUSD(shippingCents)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-[var(--tpd-text-muted)]">
                  Total estimado
                </span>
                <span className="text-2xl font-semibold tabular-nums text-[var(--tpd-text)]">
                  {formatUSD(estimatedTotalCents)}
                </span>
              </div>

              <p className="text-xs text-[var(--tpd-text-subtle)]">
                Podrás ingresar tus cupones de descuento (
                <code
                  className="font-mono font-semibold"
                  style={{ color: "var(--brand-secondary-text)" }}
                >
                  BIENVENIDA10
                </code>{" "}
                o{" "}
                <code
                  className="font-mono font-semibold"
                  style={{ color: "var(--brand-secondary-text)" }}
                >
                  ENVIOGRATIS
                </code>
                ) en el siguiente paso.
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
