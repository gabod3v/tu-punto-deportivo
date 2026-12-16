"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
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
      <div className="flex h-full w-full flex-col border-l border-white/[0.08] bg-[#0D0D0D] text-white shadow-2xl">
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-baseline gap-2.5">
            <h1
              id="cart-drawer-title"
              className="text-lg font-medium tracking-tight text-white"
            >
              Bolsa
            </h1>
            <span className="text-sm tabular-nums text-neutral-400">
              ({itemCount})
            </span>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar bolsa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle free shipping progress bar */}
        <div className="border-b border-white/[0.08] bg-[#111111] px-6 py-3.5">
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-300">
            <span>
              {remainingForFreeShipping > 0 ? (
                <>
                  Añade{" "}
                  <strong className="font-semibold text-white">
                    {formatUSD(remainingForFreeShipping)}
                  </strong>{" "}
                  para activar{" "}
                  <span className="font-mono text-[11px] font-medium text-white">
                    ENVIOGRATIS
                  </span>
                </>
              ) : (
                <>
                  Envío gratis disponible con{" "}
                  <span className="font-mono text-[11px] font-semibold text-white">
                    ENVIOGRATIS
                  </span>
                </>
              )}
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-neutral-500">
              {freeShippingProgress}%
            </span>
          </div>
          <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${freeShippingProgress}%`,
                backgroundColor: "var(--brand-accent)",
              }}
            />
          </div>
        </div>

        {/* Bag items */}
        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.08] bg-[#141414]">
                <ShoppingBag
                  className="h-6 w-6 text-neutral-400"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-5 text-base font-medium text-white">
                Tu bolsa está vacía
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-neutral-400">
                Explora la colección técnica y guarda las piezas diseñadas para tu ritmo.
              </p>
              <Link
                href="/tienda"
                onClick={closeCart}
                className="btn-nike mt-7 inline-flex items-center justify-center px-7 py-3 text-sm"
              >
                Explorar tienda
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.08]">
              {items.map((item) => {
                const atMaxStock = item.quantity >= item.maxStock;
                return (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <Link
                      href={`/producto/${item.productSlug}`}
                      onClick={closeCart}
                      className="relative h-24 w-24 shrink-0 overflow-hidden bg-[#161616]"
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
                            className="block truncate text-sm font-medium text-white underline-offset-4 hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-1 text-xs text-neutral-400">
                            Talla {item.size} · {formatUSD(item.priceCents)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Eliminar ${item.productName} talla ${item.size}`}
                          className="rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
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
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[1.75rem] text-center text-xs font-medium tabular-nums text-white">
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
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          {atMaxStock ? (
                            <span className="text-[11px] text-amber-400/90">
                              Máx. {item.maxStock}
                            </span>
                          ) : null}
                        </div>

                        <p className="text-sm font-medium tabular-nums text-white">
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
          <div className="border-t border-white/[0.08] bg-[#0D0D0D] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-neutral-400">Subtotal estimado</span>
              <span className="text-lg font-medium tabular-nums text-white">
                {formatUSD(subtotalCents)}
              </span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Envío y códigos promocionales se calculan al finalizar la compra.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn-nike flex w-full items-center justify-center px-6 py-3.5 text-sm"
              >
                Finalizar compra
              </Link>
              <Link
                href="/carrito"
                onClick={closeCart}
                className="btn-nike-outline flex w-full items-center justify-center px-6 py-3 text-sm"
              >
                Ver bolsa completa
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
