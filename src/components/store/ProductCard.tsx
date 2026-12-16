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
  const sortedVariants = sortVariantsBySize(product.variants);
  const totalStock = sortedVariants.reduce((sum, v) => sum + v.stock, 0);
  const inStockSizes = sortedVariants
    .filter((v) => v.stock > 0)
    .map((v) => v.size);
  const isSoldOut = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 5;

  return (
    <article className="card-nike group flex flex-col">
      <Link
        href={`/producto/${product.slug}`}
        className="flex h-full flex-col focus-visible:outline-none"
      >
        {/* Crisp studio photo stage framed cleanly in both light and dark mode */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#0F1115] ring-1 ring-[var(--tpd-border)]">
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={primaryImage.alt || product.name}
              loading="lazy"
              className={`h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                isSoldOut ? "opacity-55" : ""
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#0F1115] text-xs uppercase tracking-widest text-neutral-400">
              Sin imagen
            </div>
          )}
        </div>

        {/* Minimal left-aligned editorial metadata */}
        <div className="flex flex-1 flex-col pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <p
              className="truncate text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: "var(--brand-secondary-text)" }}
            >
              {product.brand.name}
            </p>
            {isSoldOut ? (
              <span className="shrink-0 text-[11px] font-medium text-[var(--tpd-text-subtle)]">
                Agotado
              </span>
            ) : isLowStock ? (
              <span className="shrink-0 text-[11px] font-medium text-amber-400">
                Pocas unidades
              </span>
            ) : null}
          </div>

          <h3 className="mt-1 text-[15px] font-medium leading-snug text-[var(--tpd-text)] underline-offset-4 group-hover:underline">
            {product.name}
          </h3>

          <p className="mt-0.5 truncate text-sm text-[var(--tpd-text-muted)]">
            {product.subcategory} · {product.category}
          </p>

          <p className="mt-1 text-xs text-[var(--tpd-text-subtle)]">
            {inStockSizes.length > 0
              ? `Tallas: ${inStockSizes.join(", ")}`
              : "Sin tallas disponibles"}
          </p>

          <p className="mt-auto pt-2 text-[15px] font-medium tabular-nums text-[var(--tpd-text)]">
            {formatUSD(product.priceCents)}
          </p>
        </div>
      </Link>
    </article>
  );
}
