"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatUSD } from "@/lib/format";

const FREE_SHIPPING_THRESHOLD_CENTS = 10000; // $100.00 USD for ENVIOGRATIS

export function CartDrawer() {
  const {
    items,
    isOpen,
    itemCount,
    subtotalCents,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pointerDownOutsideRef = useRef(false);

  // Sync native <dialog> top-layer state with CartContext
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback click-outside dismiss for browsers without closedby="any" support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      pointerDownOutsideRef.current =
        event.target === dialog && isOutside(event);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (
        pointerDownOutsideRef.current &&
        event.target === dialog &&
        isOutside(event)
      ) {
        dialog.close();
      }
      pointerDownOutsideRef.current = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100)
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      onClose={closeCart}
      className="cart-dialog"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="flex h-full w-full flex-col border-l border-white/10 bg-[#0D0F15] text-white shadow-2xl">
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag
              className="h-5 w-5 text-[#C6FF00]"
              aria-hidden="true"
            />
            <h2
              id="cart-drawer-title"
              className="font-display text-2xl font-bold uppercase tracking-wide"
            >
              Tu Carrito
            </h2>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-white/80">
              {itemCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar carrito"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/75 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Free shipping progress hint */}
        <div className="border-b border-white/10 bg-[#101218] px-5 py-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-white/85">
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-[#C6FF00]"
                aria-hidden="true"
              />
              {remainingForFreeShipping > 0 ? (
                <>
                  Te faltan{" "}
                  <strong className="text-[#C6FF00]">
                    {formatUSD(remainingForFreeShipping)}
                  </strong>{" "}
                  para usar{" "}
                  <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-white">
                    ENVIOGRATIS
                  </code>
                </>
              ) : (
                <>
                  Pedido apto para cupón{" "}
                  <code className="rounded bg-[#C6FF00]/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#C6FF00]">
                    ENVIOGRATIS
                  </code>
                </>
              )}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-white/50">
              {freeShippingProgress}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#C6FF00] transition-[width] duration-300"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#141720]">
                <ShoppingBag
                  className="h-7 w-7 text-white/40"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-white">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-white/60">
                Explora nuestra colección técnica de alto rendimiento y añade tus prendas favoritas.
              </p>
              <Link
                href="/tienda"
                onClick={closeCart}
                className="btn-volt mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm uppercase tracking-wider"
              >
                Explorar tienda
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const atMaxStock = item.quantity >= item.maxStock;
                return (
                  <li
                    key={item.variantId}
                    className="flex gap-3.5 rounded-xl border border-white/10 bg-[#141720] p-3"
                  >
                    <Link
                      href={`/producto/${item.productSlug}`}
                      onClick={closeCart}
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0A0C12]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/producto/${item.productSlug}`}
                            onClick={closeCart}
                            className="block truncate text-sm font-semibold text-white transition-colors hover:text-[#C6FF00]"
                          >
                            {item.productName}
                          </Link>
                          <div className="mt-1 flex items-center gap-2 text-xs text-white/60">
                            <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white/85">
                              Talla {item.size}
                            </span>
                            <span>{formatUSD(item.priceCents)} c/u</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Eliminar ${item.productName} talla ${item.size}`}
                          className="rounded-lg p-1.5 text-white/45 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <div className="inline-flex items-center rounded-lg border border-white/12 bg-[#0D0F15]">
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
                              className="inline-flex h-7 w-7 items-center justify-center text-white/80 transition-colors hover:text-[#C6FF00] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[2rem] text-center text-xs font-semibold tabular-nums text-white">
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
                              className="inline-flex h-7 w-7 items-center justify-center text-white/80 transition-colors hover:text-[#C6FF00] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <span
                            className={`text-[10px] ${
                              atMaxStock ? "text-amber-300" : "text-white/45"
                            }`}
                          >
                            {atMaxStock
                              ? `Máx. disponible (${item.maxStock})`
                              : `Stock: ${item.maxStock}`}
                          </span>
                        </div>

                        <p className="text-sm font-bold tabular-nums text-white">
                          {formatUSD(item.priceCents * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer footer */}
        {items.length > 0 ? (
          <div className="border-t border-white/10 bg-[#101218] px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/70">Subtotal estimado</span>
              <span className="font-display text-2xl font-bold tabular-nums text-white">
                {formatUSD(subtotalCents)}
              </span>
            </div>
            <p className="mt-1 text-xs text-white/50">
              Envío y cupones de descuento se aplican en el checkout.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn-volt flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm uppercase tracking-wider"
              >
                Finalizar compra
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/carrito"
                onClick={closeCart}
                className="flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white/85 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                Ver carrito completo
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
