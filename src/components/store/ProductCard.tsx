import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatUSD, SIZES } from "@/lib/format";

export interface StoreProductImage {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface StoreProductVariant {
  id: string;
  size: string;
  stock: number;
  sku: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  priceCents: number;
  colorway: string;
  accentHex: string;
  featured: boolean;
  active: boolean;
  images: StoreProductImage[];
  variants: StoreProductVariant[];
}

const SIZE_ORDER = new Map<string, number>(
  SIZES.map((size, idx) => [size, idx])
);

export function sortVariantsBySize(
  variants: StoreProductVariant[]
): StoreProductVariant[] {
  return [...variants].sort((a, b) => {
    const orderA = SIZE_ORDER.get(a.size) ?? 99;
    const orderB = SIZE_ORDER.get(b.size) ?? 99;
    return orderA - orderB;
  });
}

interface ProductCardProps {
  product: StoreProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0];
  const sortedVariants = sortVariantsBySize(product.variants);
  const totalStock = sortedVariants.reduce((sum, v) => sum + v.stock, 0);
  const inStockSizes = sortedVariants.filter((v) => v.stock > 0);
  const isSoldOut = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 5;

  return (
    <article className="card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141720]">
      <Link
        href={`/producto/${product.slug}`}
        className="flex h-full flex-col focus-visible:outline-none"
      >
        {/* Image stage */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0A0C12]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25 transition-opacity duration-300 group-hover:opacity-45"
            style={{
              background: `radial-gradient(circle at 75% 20%, ${product.accentHex || "#C6FF00"}33, transparent 60%)`,
            }}
          />

          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={primaryImage.alt || product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#0F121A] text-xs uppercase tracking-widest text-white/35">
              Sin imagen
            </div>
          )}

          {/* Top overlay badges */}
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="rounded-full border border-white/15 bg-[#07080B]/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
              {product.category}
            </span>

            {isSoldOut ? (
              <span className="rounded-full border border-rose-500/40 bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-200 backdrop-blur-md">
                Agotado
              </span>
            ) : isLowStock ? (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md">
                Últimas {totalStock} uds.
              </span>
            ) : product.featured ? (
              <span className="rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C6FF00] backdrop-blur-md">
                Destacado
              </span>
            ) : null}
          </div>

          {/* Bottom quick-view cue */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141720] via-[#141720]/40 to-transparent" />
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-medium text-white/55">
                {product.colorway}
              </p>
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/60 transition-colors duration-200 group-hover:border-[#C6FF00]/50 group-hover:bg-[#C6FF00] group-hover:text-[#07080B]"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>

            <h3 className="mt-1.5 font-display text-xl font-bold uppercase leading-tight tracking-wide text-white transition-colors group-hover:text-[#C6FF00] sm:text-2xl">
              {product.name}
            </h3>

            {product.subtitle ? (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/60">
                {product.subtitle}
              </p>
            ) : null}
          </div>

          <div className="mt-4 border-t border-white/10 pt-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-2xl font-extrabold tabular-nums text-white">
                {formatUSD(product.priceCents)}
              </p>
              <p
                className={`text-[11px] font-medium ${
                  isSoldOut
                    ? "text-rose-300"
                    : isLowStock
                      ? "text-amber-300"
                      : "text-white/55"
                }`}
              >
                {isSoldOut
                  ? "Sin stock"
                  : `${totalStock} ${totalStock === 1 ? "unidad" : "unidades"}`}
              </p>
            </div>

            {/* Available sizes strip */}
            {sortedVariants.length > 0 ? (
              <div
                aria-label="Tallas disponibles"
                className="mt-3 flex flex-wrap gap-1.5"
              >
                {sortedVariants.map((variant) => {
                  const available = variant.stock > 0;
                  return (
                    <span
                      key={variant.id}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                        available
                          ? "border-white/15 bg-white/[0.04] text-white/85"
                          : "border-white/5 bg-transparent text-white/25 line-through"
                      }`}
                    >
                      {variant.size}
                    </span>
                  );
                })}
                {inStockSizes.length === 0 ? (
                  <span className="sr-only">Sin tallas disponibles</span>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
