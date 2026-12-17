"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ZoomIn,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatUSD } from "@/lib/format";
import {
  ProductCard,
  sortVariantsBySize,
  type StoreProduct,
} from "@/components/store/ProductCard";

interface ProductDetailClientProps {
  product: StoreProduct;
  relatedProducts: StoreProduct[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { items, addItem, openCart } = useCart();

  const sortedVariants = useMemo(
    () => sortVariantsBySize(product.variants),
    [product.variants]
  );

  const firstAvailableVariant = useMemo(
    () => sortedVariants.find((v) => v.stock > 0) ?? sortedVariants[0] ?? null,
    [sortedVariants]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    firstAvailableVariant?.id ?? ""
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const images = product.images;
  const activeImage = images[activeImageIndex] ?? images[0] ?? null;

  const selectedVariant = useMemo(
    () =>
      sortedVariants.find((v) => v.id === selectedVariantId) ??
      firstAvailableVariant,
    [sortedVariants, selectedVariantId, firstAvailableVariant]
  );

  const inCartQty = useMemo(() => {
    if (!selectedVariant) return 0;
    const found = items.find((i) => i.variantId === selectedVariant.id);
    return found?.quantity ?? 0;
  }, [items, selectedVariant]);

  const remainingStock = selectedVariant
    ? Math.max(0, selectedVariant.stock - inCartQty)
    : 0;

  // Keep quantity strictly clamped to remaining available stock
  useEffect(() => {
    if (remainingStock <= 0) {
      setQuantity(1);
    } else {
      setQuantity((prev) => Math.min(Math.max(1, prev), remainingStock));
    }
  }, [remainingStock, selectedVariantId]);

  const handleSelectVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedVariant || selectedVariant.stock <= 0 || remainingStock <= 0) {
      return;
    }

    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      size: selectedVariant.size,
      priceCents: product.priceCents,
      quantity: Math.min(quantity, remainingStock),
      maxStock: selectedVariant.stock,
      imageUrl: images[0]?.url ?? "",
    });
    openCart();
  };

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setIsZoomed(false);
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setIsZoomed(false);
  };

  return (
    <div className="min-h-screen bg-[var(--tpd-bg)]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        {/* Minimal Breadcrumb */}
        <nav aria-label="Ruta de navegación" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-[var(--tpd-text-subtle)]">
            <li>
              <Link
                href="/"
                className="transition-colors hover:text-[var(--tpd-text)]"
              >
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/tienda"
                className="transition-colors hover:text-[var(--tpd-text)]"
              >
                Tienda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/tienda?category=${encodeURIComponent(product.category)}`}
                className="transition-colors hover:text-[var(--tpd-text)]"
              >
                {product.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/tienda?category=${encodeURIComponent(
                  product.category
                )}&subcategory=${encodeURIComponent(product.subcategory)}`}
                className="transition-colors hover:text-[var(--tpd-text)]"
              >
                {product.subcategory}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              aria-current="page"
              className="font-medium text-[var(--tpd-text)]"
            >
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Two-Column Product Layout */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Vertical Thumbnail Rail (desktop) + Clean Studio Canvas */}
          <div className="flex flex-col-reverse gap-3.5 lg:col-span-7 lg:flex-row">
            {/* Thumbnail Rail */}
            {images.length > 1 ? (
              <div
                role="group"
                aria-label="Miniaturas del producto"
                className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 lg:w-20 lg:shrink-0 lg:flex-col lg:overflow-visible lg:pb-0"
              >
                {images.map((img, idx) => {
                  const selected = idx === activeImageIndex;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`Ver imagen ${idx + 1} de ${images.length}`}
                      onClick={() => {
                        setActiveImageIndex(idx);
                        setIsZoomed(false);
                      }}
                      className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-[2px] bg-[#0F1115] transition-all lg:h-20 lg:w-20 ${
                        selected
                          ? "opacity-100 ring-2 ring-[var(--brand-accent)]"
                          : "opacity-60 ring-1 ring-[var(--tpd-border)] hover:opacity-100 hover:ring-[var(--tpd-border-strong)]"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt || `${product.name} vista ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Studio Image Stage */}
            <div className="tpd-media-overlay group relative aspect-[4/5] flex-1 overflow-hidden rounded-[2px] bg-[#0F1115] ring-1 ring-[var(--tpd-border)]">
              {activeImage ? (
                <img
                  src={activeImage.url}
                  alt={activeImage.alt || product.name}
                  onClick={() => setIsZoomed((prev) => !prev)}
                  className={`h-full w-full cursor-zoom-in object-cover object-center transition-transform duration-500 ease-out ${
                    isZoomed
                      ? "scale-125 cursor-zoom-out"
                      : "group-hover:scale-[1.02]"
                  }`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm uppercase tracking-widest text-neutral-400">
                  Sin imagen disponible
                </div>
              )}

              {/* Subtle zoom toggle */}
              {activeImage ? (
                <button
                  type="button"
                  onClick={() => setIsZoomed((prev) => !prev)}
                  aria-pressed={isZoomed}
                  aria-label={
                    isZoomed
                      ? "Alejar imagen del producto"
                      : "Acercar imagen del producto"
                  }
                  className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 bg-black/75 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#080808]"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}

              {/* Clean bottom-right gallery arrows */}
              {images.length > 1 ? (
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Imagen anterior"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-black/80 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#080808]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Imagen siguiente"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-black/80 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#080808]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Right: Sticky Purchase Column */}
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            {/* Editorial Title Block */}
            <div className="space-y-2 border-b border-[var(--tpd-border)] pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--tpd-text-muted)]">
                <Link
                  href={`/tienda?brand=${encodeURIComponent(product.brand.slug)}`}
                  className="font-semibold uppercase tracking-[0.16em] underline-offset-4 transition-opacity hover:underline hover:opacity-80"
                  style={{ color: "var(--brand-secondary-text)" }}
                >
                  {product.brand.name}
                </Link>
                <span aria-hidden="true">·</span>
                <span>{product.subcategory}</span>
                {product.featured ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--tpd-text)]">
                      Destacado
                    </span>
                  </>
                ) : null}
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-[var(--tpd-text)] sm:text-4xl">
                {product.name}
              </h1>

              {product.subtitle ? (
                <p className="text-base text-[var(--tpd-text-muted)]">
                  {product.subtitle}
                </p>
              ) : null}

              <p className="text-sm text-[var(--tpd-text-subtle)]">
                {product.colorway}
              </p>

              <div className="flex items-baseline gap-3 pt-2">
                <p className="text-2xl font-medium tabular-nums text-[var(--tpd-text)]">
                  {formatUSD(product.priceCents)}
                </p>
                <span className="text-xs text-[var(--tpd-text-subtle)]">
                  USD · Impuestos incluidos
                </span>
              </div>
            </div>

            {/* Crisp PUMA Size Selector Grid */}
            <fieldset className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                  Selecciona tu talla
                </legend>
                {selectedVariant ? (
                  <span className="font-mono text-xs text-[var(--tpd-text-subtle)]">
                    SKU: {selectedVariant.sku}
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {sortedVariants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  const soldOut = variant.stock === 0;
                  const lowStock = variant.stock > 0 && variant.stock <= 3;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={soldOut}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectVariant(variant.id)}
                      className={`relative flex min-h-[54px] flex-col items-center justify-center overflow-hidden rounded-[2px] border px-3 py-2 text-center transition-all ${
                        soldOut
                          ? "cursor-not-allowed border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-subtle)] opacity-45"
                          : isSelected
                            ? ""
                            : "border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] text-[var(--tpd-text)] hover:border-[var(--brand-accent)]"
                      }`}
                      style={
                        soldOut
                          ? {
                              backgroundImage:
                                "linear-gradient(to bottom right, transparent calc(50% - 0.5px), var(--tpd-border-strong) calc(50% - 0.5px), var(--tpd-border-strong) calc(50% + 0.5px), transparent calc(50% + 0.5px))",
                            }
                          : isSelected
                            ? {
                                backgroundColor: "var(--brand-accent)",
                                color: "var(--brand-accent-fg)",
                                borderColor: "var(--brand-accent)",
                              }
                            : undefined
                      }
                    >
                      <span
                        className={`text-sm font-bold uppercase ${
                          soldOut ? "line-through" : ""
                        }`}
                      >
                        {variant.size}
                      </span>
                      <span
                        className={`mt-0.5 text-[11px] ${
                          soldOut
                            ? "no-underline"
                            : isSelected
                              ? "opacity-80"
                              : lowStock
                                ? "text-amber-400"
                                : "text-[var(--tpd-text-subtle)]"
                        }`}
                      >
                        {soldOut ? "Agotado" : `${variant.stock} disp.`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live stock readout */}
              {selectedVariant ? (
                <div
                  aria-live="polite"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-4 py-3 text-sm"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Package
                      className={`h-4 w-4 ${
                        selectedVariant.stock === 0
                          ? "text-rose-400"
                          : selectedVariant.stock <= 3
                            ? "text-amber-400"
                            : "text-emerald-400"
                      }`}
                      aria-hidden="true"
                    />
                    {selectedVariant.stock === 0 ? (
                      <span className="text-rose-300">Agotado</span>
                    ) : selectedVariant.stock <= 3 ? (
                      <span className="text-amber-300">
                        Últimas {selectedVariant.stock}{" "}
                        {selectedVariant.stock === 1 ? "unidad" : "unidades"}
                      </span>
                    ) : (
                      <span className="text-[var(--tpd-text)]">
                        {selectedVariant.stock} disponibles en stock
                      </span>
                    )}
                  </span>

                  {inCartQty > 0 ? (
                    <span className="text-xs text-[var(--tpd-text-muted)]">
                      En tu bolsa: {inCartQty}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </fieldset>

            {/* Quantity & Full-width Sharp PUMA Primary CTA */}
            <div className="space-y-3 pt-1">
              {selectedVariant && selectedVariant.stock > 0 ? (
                remainingStock > 0 ? (
                  <>
                    <div className="flex items-center justify-between rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-4 py-2">
                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)]">
                        Cantidad
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((q) => Math.max(1, q - 1))
                          }
                          disabled={quantity <= 1}
                          aria-label="Disminuir cantidad"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-[2.25rem] text-center text-base font-bold tabular-nums text-[var(--tpd-text)]"
                        >
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((q) =>
                              Math.min(remainingStock, q + 1)
                            )
                          }
                          disabled={quantity >= remainingStock}
                          aria-label="Aumentar cantidad"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="btn-nike flex w-full items-center justify-center gap-2.5 px-6 py-4 text-sm"
                    >
                      <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
                      <span>
                        AGREGAR A LA BOLSA ·{" "}
                        {formatUSD(product.priceCents * quantity)}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="space-y-3 rounded-[2px] border border-amber-500/35 bg-amber-500/10 p-4">
                    <p className="text-sm text-amber-200">
                      Ya tienes el stock máximo disponible (
                      {selectedVariant.stock}{" "}
                      {selectedVariant.stock === 1 ? "unidad" : "unidades"}) de
                      la talla {selectedVariant.size} en tu bolsa.
                    </p>
                    <button
                      type="button"
                      onClick={openCart}
                      className="btn-nike inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      VER BOLSA
                    </button>
                  </div>
                )
              ) : (
                <button
                  type="button"
                  disabled
                  className="btn-nike flex w-full items-center justify-center gap-2 px-6 py-4 text-sm"
                >
                  TALLA AGOTADA
                </button>
              )}

              {inCartQty > 0 && remainingStock > 0 ? (
                <p className="text-xs text-[var(--tpd-text-subtle)]">
                  Puedes agregar hasta {remainingStock}{" "}
                  {remainingStock === 1
                    ? "unidad adicional"
                    : "unidades adicionales"}{" "}
                  de esta talla.
                </p>
              ) : null}
            </div>

            {/* Editorial Description & Collapsible Details */}
            <div className="divide-y divide-[var(--tpd-border)] border-y border-[var(--tpd-border)]">
              <div className="py-5">
                <p className="text-sm leading-relaxed text-[var(--tpd-text-muted)]">
                  {product.description}
                </p>
              </div>

              <details open className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-[var(--tpd-text)]">
                  <span>Envío y garantía de stock</span>
                  <ChevronDown
                    className="h-4 w-4 text-[var(--tpd-text-muted)] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="mt-4 space-y-2.5 text-sm text-[var(--tpd-text-muted)]">
                  <p className="flex items-center gap-2.5">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[var(--tpd-text)]"
                      aria-hidden="true"
                    />
                    <span>
                      Producto original {product.brand.name} con reserva atómica
                      y stock verificado al confirmar.
                    </span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--tpd-text)]"
                      aria-hidden="true"
                    />
                    <span>Envío estándar $12.00 USD a domicilio.</span>
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 ? (
          <section
            aria-labelledby="related-products-heading"
            className="mt-24 border-t border-[var(--tpd-border)] pt-12"
          >
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                  Más en {product.category}
                </p>
                <h2
                  id="related-products-heading"
                  className="mt-1 text-2xl font-medium tracking-tight text-[var(--tpd-text)] sm:text-3xl"
                >
                  También te puede interesar
                </h2>
              </div>
              <Link
                href={`/tienda?category=${encodeURIComponent(product.category)}`}
                className="text-sm font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
              >
                Ver toda la categoría →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
