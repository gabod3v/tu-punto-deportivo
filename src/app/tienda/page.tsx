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

function readParam(
  value: string | string[] | undefined
): string {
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
    <div className="relative">
      {/* Subtle hero header */}
      <section className="border-b border-white/10 bg-[#101218]/60 bg-tech-grid">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6FF00]">
            Catálogo técnico · Stock en tiempo real
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl lg:text-6xl">
            Indumentaria de alto rendimiento
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            Filtra por disciplina, talla disponible y rango de precio. Todas las prendas muestran existencias reales actualizadas por variante.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CatalogClient
          initialProducts={products}
          initialFilters={initialFilters}
        />
      </section>
    </div>
  );
}
