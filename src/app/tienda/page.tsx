import type { Metadata } from "next";
import {
  getAllBrandsWithCount,
  getFilteredProducts,
} from "@/modules/catalog/queries";
import {
  CatalogClient,
  type CatalogInitialFilters,
} from "@/components/store/CatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tienda",
  description:
    "Explora nuestra colección multimarca de indumentaria, calzado y equipamiento deportivo con stock en tiempo real por talla.",
};

function readParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

interface TiendaPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TiendaPage({ searchParams }: TiendaPageProps) {
  const sp = await searchParams;

  const q = readParam(sp.q);
  const brand = readParam(sp.brand) || "Todas";
  const category = readParam(sp.category) || "Todas";
  const subcategory = readParam(sp.subcategory) || "Todas";
  const size = readParam(sp.size) || "Todas";
  const minPriceStr = readParam(sp.minPrice);
  const maxPriceStr = readParam(sp.maxPrice);
  const sort = readParam(sp.sort) || "featured";

  const minPrice =
    minPriceStr.trim() !== "" && !Number.isNaN(Number(minPriceStr))
      ? Number(minPriceStr)
      : undefined;
  const maxPrice =
    maxPriceStr.trim() !== "" && !Number.isNaN(Number(maxPriceStr))
      ? Number(maxPriceStr)
      : undefined;

  const [products, brands] = await Promise.all([
    getFilteredProducts({
      q: q || undefined,
      brand: brand !== "Todas" ? brand : undefined,
      category: category !== "Todas" ? category : undefined,
      subcategory: subcategory !== "Todas" ? subcategory : undefined,
      size: size !== "Todas" ? size : undefined,
      minPrice,
      maxPrice,
      sort,
    }),
    getAllBrandsWithCount(),
  ]);

  const initialFilters: CatalogInitialFilters = {
    q,
    brand,
    category,
    subcategory,
    size,
    minPrice: minPriceStr,
    maxPrice: maxPriceStr,
    sort,
  };

  return (
    <div className="min-h-screen bg-[var(--tpd-bg)]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <CatalogClient
          initialProducts={products}
          initialBrands={brands}
          initialFilters={initialFilters}
        />
      </div>
    </div>
  );
}
