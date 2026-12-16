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
  const inStockSizes = sortedVariants
    .filter((v) => v.stock > 0)
    .map((v) => v.size);
  const isSoldOut = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 5;

  const eyebrowLabel = isSoldOut
    ? "Agotado"
    : isLowStock
      ? "Pocas unidades"
      : product.featured
        ? "Destacado"
        : null;

  return (
    <article className="card-nike group flex flex-col">
      <Link
        href={`/producto/${product.slug}`}
        className="flex h-full flex-col focus-visible:outline-none"
      >
        {/* Clean #141414 square studio photo tile */}
        <div className="relative aspect-square w-full overflow-hidden bg-[#141414]">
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
            <div className="flex h-full w-full items-center justify-center bg-[#141414] text-xs uppercase tracking-widest text-neutral-500">
              Sin imagen
            </div>
          )}
        </div>

        {/* Minimal left-aligned Nike editorial metadata */}
        <div className="flex flex-1 flex-col pt-3.5">
          {eyebrowLabel ? (
            <p
              className={`text-xs font-medium ${
                isSoldOut
                  ? "text-neutral-500"
                  : isLowStock
                    ? "text-amber-400/90"
                    : "text-neutral-400"
              }`}
            >
              {eyebrowLabel}
            </p>
          ) : null}

          <h3 className="mt-0.5 text-[15px] font-medium leading-snug text-white underline-offset-4 group-hover:underline">
            {product.name}
          </h3>

          <p className="mt-0.5 truncate text-sm text-neutral-400">
            {product.category} · {product.colorway}
          </p>

          <p className="mt-1 text-xs text-neutral-500">
            {inStockSizes.length > 0
              ? `Tallas: ${inStockSizes.join(", ")}`
              : "Sin tallas disponibles"}
          </p>

          <p className="mt-auto pt-2 text-[15px] font-medium tabular-nums text-white">
            {formatUSD(product.priceCents)}
          </p>
        </div>
      </Link>
    </article>
  );
}
