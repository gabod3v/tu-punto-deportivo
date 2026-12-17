import Link from "next/link";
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

export interface StoreProductBrand {
  id: string;
  slug: string;
  name: string;
  tagline?: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  subcategory: string;
  brand: StoreProductBrand;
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
  const secondaryImage = product.images[1];
  const sortedVariants = sortVariantsBySize(product.variants);
  const totalStock = sortedVariants.reduce((sum, v) => sum + v.stock, 0);
  const inStockSizes = sortedVariants
    .filter((v) => v.stock > 0)
    .map((v) => v.size);
  const isSoldOut = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 5;
  const hasSecondaryImage = Boolean(secondaryImage?.url);

  const badge = isSoldOut
    ? {
        label: "AGOTADO",
        className:
          "border border-white/20 bg-[#080808]/90 text-white backdrop-blur-sm",
      }
    : isLowStock
      ? {
          label: "POCAS UNIDADES",
          className: "bg-amber-400 text-[#080808]",
        }
      : product.featured
        ? {
            label: "DESTACADO",
            className: "bg-white text-[#080808]",
          }
        : null;

  return (
    <article className="group flex flex-col">
      <Link
        href={`/producto/${product.slug}`}
        className="flex h-full flex-col focus-visible:outline-none"
      >
        {/* Sharp PUMA studio photo stage framed cleanly in both light and dark mode */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-[#111318] ring-1 ring-[var(--tpd-border)] transition-colors duration-200 group-hover:ring-[var(--tpd-border-strong)]">
          {primaryImage ? (
            <>
              <img
                src={primaryImage.url}
                alt={primaryImage.alt || product.name}
                loading="lazy"
                className={`h-full w-full object-cover object-center ${
                  hasSecondaryImage
                    ? "transition-opacity duration-300 ease-out"
                    : "transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                } ${isSoldOut ? "opacity-55" : ""}`}
              />
              {hasSecondaryImage && secondaryImage ? (
                <img
                  src={secondaryImage.url}
                  alt={secondaryImage.alt || `${product.name} vista alternativa`}
                  loading="lazy"
                  aria-hidden="true"
                  className={`absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 ${
                    isSoldOut ? "group-hover:opacity-55" : ""
                  }`}
                />
              ) : null}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#111318] text-xs font-bold uppercase tracking-[0.14em] text-neutral-400">
              Sin imagen
            </div>
          )}

          {/* Minimalist top-left sharp PUMA status tag */}
          {badge ? (
            <span
              className={`pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded-[2px] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${badge.className}`}
            >
              {badge.label}
            </span>
          ) : null}

          {/* PUMA quick-size hover strip */}
          {inStockSizes.length > 0 ? (
            <div
              aria-label={`Tallas disponibles: ${inStockSizes.join(", ")}`}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 translate-y-1 border-t border-white/10 bg-[#080808]/85 px-2.5 py-2 opacity-0 backdrop-blur-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 [@media(pointer:coarse)]:hidden"
            >
              <div className="flex flex-wrap items-center gap-1">
                {inStockSizes.map((size) => (
                  <span
                    key={size}
                    className="inline-flex min-w-[26px] items-center justify-center rounded-[2px] border border-white/25 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-white"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Left-aligned PUMA athletic metadata */}
        <div className="flex flex-1 flex-col pt-3">
          <p
            className="truncate text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: "var(--brand-secondary-text)" }}
          >
            {product.brand.name}
          </p>

          <h3 className="mt-1 text-[15px] font-bold leading-snug tracking-tight text-[var(--tpd-text)] underline-offset-4 group-hover:underline">
            {product.name}
          </h3>

          <p className="mt-0.5 truncate text-xs text-[var(--tpd-text-muted)]">
            {product.subcategory} · {product.colorway || product.category}
          </p>

          <p className="mt-auto pt-2 text-[15px] font-bold tabular-nums text-[var(--tpd-text)]">
            {formatUSD(product.priceCents)}
          </p>
        </div>
      </Link>
    </article>
  );
}
