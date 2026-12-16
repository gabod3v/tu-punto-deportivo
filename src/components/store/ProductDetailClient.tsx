"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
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

  const accentHex = product.accentHex || "#C6FF00";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Ruta de navegación" className="mb-8">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-white/55">
          <li>
            <Link href="/" className="transition-colors hover:text-white">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/tienda" className="transition-colors hover:text-white">
              Tienda
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/tienda?category=${encodeURIComponent(product.category)}`}
              className="transition-colors hover:text-white"
            >
              {product.category}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-white">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* Main two-column product layout */}
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Interactive gallery */}
        <div className="space-y-4 lg:col-span-7">
          <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-[#0D1017]">
            {/* Ambient accent glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(circle at 65% 25%, ${accentHex}38, transparent 62%)`,
              }}
            />

            {activeImage ? (
              <img
                src={activeImage.url}
                alt={activeImage.alt || product.name}
                onClick={() => setIsZoomed((prev) => !prev)}
                className={`h-full w-full cursor-zoom-in object-cover transition-transform duration-500 ease-out ${
                  isZoomed ? "scale-125 cursor-zoom-out" : "group-hover:scale-[1.03]"
                }`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm uppercase tracking-widest text-white/40">
                Sin imagen disponible
              </div>
            )}

            {/* Category & colorway badge */}
            <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/15 bg-[#07080B]/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                {product.category}
              </span>
              {product.featured ? (
                <span className="rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C6FF00] backdrop-blur-md">
                  Destacado
                </span>
              ) : null}
            </div>

            {/* Zoom button */}
            {activeImage ? (
              <button
                type="button"
                onClick={() => setIsZoomed((prev) => !prev)}
                aria-pressed={isZoomed}
                aria-label={
                  isZoomed ? "Alejar imagen del producto" : "Acercar imagen del producto"
                }
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#07080B]/80 text-white/85 backdrop-blur-md transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
              >
                <ZoomIn className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            ) : null}

            {/* Prev / Next gallery buttons */}
            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Imagen anterior"
                  className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#07080B]/75 text-white backdrop-blur-md transition-colors hover:border-[#C6FF00]/60 hover:text-[#C6FF00]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Imagen siguiente"
                  className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#07080B]/75 text-white backdrop-blur-md transition-colors hover:border-[#C6FF00]/60 hover:text-[#C6FF00]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          {/* Thumbnail strip */}
          {images.length > 1 ? (
            <div
              role="group"
              aria-label="Miniaturas del producto"
              className="grid grid-cols-4 gap-3 sm:grid-cols-5"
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
                    className={`relative aspect-square overflow-hidden rounded-xl border bg-[#101218] transition-all ${
                      selected
                        ? "border-[#C6FF00] ring-2 ring-[#C6FF00]/40"
                        : "border-white/10 opacity-70 hover:border-white/30 hover:opacity-100"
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
        </div>

        {/* Right: Purchase & technical details */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3 border-b border-white/10 pb-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6FF00]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accentHex }}
                aria-hidden="true"
              />
              <span>{product.colorway}</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-wide text-white sm:text-5xl">
              {product.name}
            </h1>

            {product.subtitle ? (
              <p className="text-base text-white/75">{product.subtitle}</p>
            ) : null}

            <div className="flex items-baseline gap-3 pt-1">
              <p className="font-display text-4xl font-extrabold tabular-nums text-white">
                {formatUSD(product.priceCents)}
              </p>
              <span className="text-xs uppercase tracking-wider text-white/45">
                USD · Impuestos incluidos
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-white/75 sm:text-base">
            {product.description}
          </p>

          {/* Size selector */}
          <fieldset className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <legend className="text-xs font-bold uppercase tracking-wider text-white/80">
                Selecciona tu talla
              </legend>
              {selectedVariant ? (
                <span className="font-mono text-xs text-white/50">
                  SKU: {selectedVariant.sku}
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 lg:grid-cols-3">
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
                    className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-all ${
                      soldOut
                        ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-white/25 line-through"
                        : isSelected
                          ? "border-[#C6FF00] bg-[#C6FF00]/15 text-white ring-1 ring-[#C6FF00]"
                          : "border-white/12 bg-[#141720] text-white/85 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <span className="font-mono text-sm font-bold">
                      {variant.size}
                    </span>
                    <span
                      className={`mt-0.5 text-[10px] font-medium ${
                        soldOut
                          ? "text-white/25 no-underline"
                          : lowStock
                            ? "text-amber-300"
                            : isSelected
                              ? "text-[#C6FF00]"
                              : "text-white/50"
                      }`}
                    >
                      {soldOut ? "Agotado" : `${variant.stock} disp.`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live stock indicator for selected variant */}
            {selectedVariant ? (
              <div
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#101218] px-4 py-3 text-sm"
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <Package
                    className={`h-4 w-4 ${
                      selectedVariant.stock === 0
                        ? "text-rose-400"
                        : selectedVariant.stock <= 3
                          ? "text-amber-300"
                          : "text-[#C6FF00]"
                    }`}
                    aria-hidden="true"
                  />
                  {selectedVariant.stock === 0 ? (
                    <span className="text-rose-300">Agotado</span>
                  ) : selectedVariant.stock <= 3 ? (
                    <span className="text-amber-200">
                      ¡Últimas {selectedVariant.stock}{" "}
                      {selectedVariant.stock === 1 ? "unidad" : "unidades"}!
                    </span>
                  ) : (
                    <span className="text-[#C6FF00]">
                      {selectedVariant.stock} disponibles
                    </span>
                  )}
                </span>

                {inCartQty > 0 ? (
                  <span className="text-xs font-medium text-white/70">
                    En tu carrito: {inCartQty}
                  </span>
                ) : null}
              </div>
            ) : null}
          </fieldset>

          {/* Quantity & Add to cart */}
          <div className="space-y-3 pt-1">
            {selectedVariant && selectedVariant.stock > 0 ? (
              remainingStock > 0 ? (
                <div className="flex flex-col gap-3 sm:flex-row">
                  {/* Quantity picker */}
                  <div className="inline-flex min-h-[52px] items-center justify-between rounded-xl border border-white/15 bg-[#141720] px-2 sm:w-36">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Disminuir cantidad"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-[#C6FF00] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      aria-live="polite"
                      className="min-w-[2.5rem] text-center text-base font-bold tabular-nums text-white"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(remainingStock, q + 1))
                      }
                      disabled={quantity >= remainingStock}
                      aria-label="Aumentar cantidad"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-[#C6FF00] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Primary CTA */}
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="btn-volt flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm uppercase tracking-wider"
                  >
                    <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
                    Agregar al carrito ·{" "}
                    {formatUSD(product.priceCents * quantity)}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4">
                  <p className="text-sm font-medium text-amber-200">
                    Ya tienes el stock máximo disponible ({selectedVariant.stock}{" "}
                    {selectedVariant.stock === 1 ? "unidad" : "unidades"}) de la
                    talla {selectedVariant.size} en tu carrito.
                  </p>
                  <button
                    type="button"
                    onClick={openCart}
                    className="btn-volt inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm uppercase tracking-wider"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Abrir carrito
                  </button>
                </div>
              )
            ) : (
              <button
                type="button"
                disabled
                className="btn-volt flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm uppercase tracking-wider"
              >
                Talla agotada
              </button>
            )}

            {inCartQty > 0 && remainingStock > 0 ? (
              <p className="text-xs text-white/55">
                Puedes agregar hasta {remainingStock}{" "}
                {remainingStock === 1 ? "unidad adicional" : "unidades adicionales"}{" "}
                de esta talla.
              </p>
            ) : null}
          </div>

          {/* Coupon info callout */}
          <div className="rounded-2xl border border-[#C6FF00]/25 bg-[#101218] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6FF00]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Beneficios activos en checkout
            </div>
            <ul className="mt-3 space-y-2.5 text-xs text-white/80 sm:text-sm">
              <li className="flex items-start gap-2.5">
                <Tag
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF00]"
                  aria-hidden="true"
                />
                <span>
                  Usa{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs font-bold text-white">
                    BIENVENIDA10
                  </code>{" "}
                  para obtener <strong className="text-white">10% de descuento</strong> en tu pedido.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Truck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF00]"
                  aria-hidden="true"
                />
                <span>
                  Usa{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs font-bold text-white">
                    ENVIOGRATIS
                  </code>{" "}
                  para envío sin costo en compras superiores a{" "}
                  <strong className="text-white">$100.00 USD</strong>.
                </span>
              </li>
            </ul>
          </div>

          {/* Quality guarantees */}
          <div className="grid grid-cols-2 gap-3 text-xs text-white/70">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#141720] p-3">
              <ShieldCheck
                className="h-4.5 w-4.5 shrink-0 text-[#C6FF00]"
                aria-hidden="true"
              />
              <span>Stock verificado al confirmar</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#141720] p-3">
              <CheckCircle2
                className="h-4.5 w-4.5 shrink-0 text-[#C6FF00]"
                aria-hidden="true"
              />
              <span>Envío estándar $12 USD</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 ? (
        <section
          aria-labelledby="related-products-heading"
          className="mt-20 border-t border-white/10 pt-12"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6FF00]">
                Más en {product.category}
              </p>
              <h2
                id="related-products-heading"
                className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl"
              >
                Completa tu equipamiento
              </h2>
            </div>
            <Link
              href={`/tienda?category=${encodeURIComponent(product.category)}`}
              className="text-sm font-semibold text-[#C6FF00] transition-colors hover:text-[#d6ff47]"
            >
              Ver toda la categoría →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
