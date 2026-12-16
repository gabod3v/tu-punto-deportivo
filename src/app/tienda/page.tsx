import type { Metadata } from "next";
import { getFilteredProducts } from "@/modules/catalog/queries";
import {
  CatalogClient,
  type CatalogInitialFilters,
} from "@/components/store/CatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tienda",
  description:
    "Explora nuestra colección completa de indumentaria técnica deportiva con stock en tiempo real por talla.",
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
  const category = readParam(sp.category) || "Todas";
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

  const products = await getFilteredProducts({
    q: q || undefined,
    category: category !== "Todas" ? category : undefined,
    size: size !== "Todas" ? size : undefined,
    minPrice,
    maxPrice,
    sort,
  });

  const initialFilters: CatalogInitialFilters = {
    q,
    category,
    size,
    minPrice: minPriceStr,
    maxPrice: maxPriceStr,
    sort,
  };

  return (
    <div className="min-h-screen bg-[#080808]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <CatalogClient
          initialProducts={products}
          initialFilters={initialFilters}
        />
      </div>
    </div>
  );
}
