"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { CATEGORIES, SIZES } from "@/lib/format";
import { ProductCard, type StoreProduct } from "@/components/store/ProductCard";

export interface CatalogInitialFilters {
  q: string;
  category: string;
  size: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

interface CatalogClientProps {
  initialProducts: StoreProduct[];
  initialFilters: CatalogInitialFilters;
}

const PRICE_PRESETS = [
  { id: "all", label: "Todos", min: "", max: "" },
  { id: "under-50", label: "Hasta $50", min: "", max: "50" },
  { id: "50-100", label: "$50 – $100", min: "50", max: "100" },
  { id: "over-100", label: "Más de $100", min: "100", max: "" },
] as const;

const SORT_OPTIONS = [
  { value: "featured", label: "Destacados" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "newest", label: "Más recientes" },
] as const;

function buildQueryParams(filters: CatalogInitialFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.category && filters.category !== "Todas") {
    params.set("category", filters.category);
  }
  if (filters.size && filters.size !== "Todas") {
    params.set("size", filters.size);
  }
  if (filters.minPrice.trim()) params.set("minPrice", filters.minPrice.trim());
  if (filters.maxPrice.trim()) params.set("maxPrice", filters.maxPrice.trim());
  if (filters.sort && filters.sort !== "featured") {
    params.set("sort", filters.sort);
  }
  return params;
}

export function CatalogClient({
  initialProducts,
  initialFilters,
}: CatalogClientProps) {
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [q, setQ] = useState(initialFilters.q);
  const [category, setCategory] = useState(initialFilters.category || "Todas");
  const [size, setSize] = useState(initialFilters.size || "Todas");
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
  const [sort, setSort] = useState(initialFilters.sort || "featured");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFirstRenderRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeFilters = useMemo<CatalogInitialFilters>(
    () => ({ q, category, size, minPrice, maxPrice, sort }),
    [q, category, size, minPrice, maxPrice, sort]
  );

  const hasActiveFilters = Boolean(
    q.trim() ||
      category !== "Todas" ||
      size !== "Todas" ||
      minPrice.trim() ||
      maxPrice.trim() ||
      sort !== "featured"
  );

  const fetchCatalog = useCallback(async (filters: CatalogInitialFilters) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const params = buildQueryParams(filters);
    const qs = params.toString();
    const nextUrl = qs ? `/tienda?${qs}` : "/tienda";
    window.history.replaceState(null, "", nextUrl);

    setLoading(true);
    setErrorMessage(null);

    try {
      const apiParams = new URLSearchParams(params);
      if (filters.sort) {
        apiParams.set("sort", filters.sort);
      }
      const response = await fetch(`/api/products?${apiParams.toString()}`, {
        method: "GET",
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("No pudimos actualizar el catálogo. Intenta nuevamente.");
      }
      const data = (await response.json()) as { products?: StoreProduct[] };
      if (!controller.signal.aborted) {
        setProducts(Array.isArray(data.products) ? data.products : []);
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al consultar los productos."
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Debounce text & numeric inputs, fetch smoothly on any filter change
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      void fetchCatalog(activeFilters);
    }, 220);

    return () => {
      clearTimeout(timer);
    };
  }, [activeFilters, fetchCatalog]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleClearFilters = () => {
    setQ("");
    setCategory("Todas");
    setSize("Todas");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

  return (
    <div className="space-y-8">
      {/* Search & filter controls */}
      <search
        aria-label="Buscar y filtrar productos del catálogo"
        className="rounded-2xl border border-white/10 bg-[#101218] p-5 shadow-xl sm:p-6"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchCatalog(activeFilters);
          }}
          className="space-y-5"
        >
          {/* Row 1: Search input + Sort selector */}
          <div className="grid gap-4 md:grid-cols-[1fr_240px]">
            <div>
              <label
                htmlFor="catalog-search"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/70"
              >
                Buscar prenda, tecnología o color
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-white/45"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search"
                  name="q"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Ej. cortavientos, compresión, volt, trail..."
                  className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] pl-11 pr-10 text-base text-white placeholder:text-white/40 transition-colors focus:border-[#C6FF00]/60 focus:outline-none"
                />
                {q ? (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="catalog-sort"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/70"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                Ordenar por
              </label>
              <select
                id="catalog-sort"
                name="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3.5 text-base text-white transition-colors focus:border-[#C6FF00]/60 focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[#141720] text-white"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Category & Size filter pills */}
          <div className="grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-2">
            <fieldset>
              <legend className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-white/70">
                Categoría
              </legend>
              <div className="flex flex-wrap gap-2">
                {(["Todas", ...CATEGORIES] as const).map((item) => {
                  const active = category === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(item)}
                      className={`min-h-[40px] rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                        active
                          ? "border-[#C6FF00] bg-[#C6FF00] text-[#07080B]"
                          : "border-white/12 bg-[#141720] text-white/80 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-white/70">
                Talla en stock
              </legend>
              <div className="flex flex-wrap gap-2">
                {(["Todas", ...SIZES] as const).map((item) => {
                  const active = size === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSize(item)}
                      className={`min-h-[40px] min-w-[46px] rounded-xl border px-3 py-1.5 font-mono text-sm font-semibold transition-colors ${
                        active
                          ? "border-[#C6FF00] bg-[#C6FF00] text-[#07080B]"
                          : "border-white/12 bg-[#141720] text-white/80 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Row 3: Price range + quick presets + reset */}
          <div className="flex flex-col gap-4 border-t border-white/10 pt-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="grid grid-cols-2 gap-3 sm:w-72">
                <div>
                  <label
                    htmlFor="catalog-min-price"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/70"
                  >
                    Precio mín. (USD)
                  </label>
                  <input
                    id="catalog-min-price"
                    name="minPrice"
                    type="number"
                    min={0}
                    step="1"
                    inputMode="decimal"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="0"
                    className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3.5 text-base tabular-nums text-white placeholder:text-white/35 transition-colors focus:border-[#C6FF00]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="catalog-max-price"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/70"
                  >
                    Precio máx. (USD)
                  </label>
                  <input
                    id="catalog-max-price"
                    name="maxPrice"
                    type="number"
                    min={0}
                    step="1"
                    inputMode="decimal"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="250"
                    className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3.5 text-base tabular-nums text-white placeholder:text-white/35 transition-colors focus:border-[#C6FF00]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {PRICE_PRESETS.map((preset) => {
                  const active =
                    minPrice === preset.min && maxPrice === preset.max;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setMinPrice(preset.min);
                        setMaxPrice(preset.max);
                      }}
                      className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#C6FF00]/60 bg-[#C6FF00]/15 text-[#C6FF00]"
                          : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white/85 transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Limpiar filtros
              </button>
            ) : null}
          </div>
        </form>
      </search>

      {/* Results status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          className="inline-flex items-center gap-2 text-sm text-white/75"
        >
          <SlidersHorizontal
            className="h-4 w-4 text-[#C6FF00]"
            aria-hidden="true"
          />
          <span>
            Mostrando{" "}
            <strong className="font-semibold text-white">
              {products.length}
            </strong>{" "}
            {products.length === 1 ? "producto" : "productos"}
            {category !== "Todas" ? ` en ${category}` : ""}
            {size !== "Todas" ? ` · Talla ${size}` : ""}
          </span>
        </p>

        {loading ? (
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#C6FF00]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Actualizando catálogo...
          </span>
        ) : null}
      </div>

      {/* Error alert */}
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Product grid or crisp empty state */}
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#101218] px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#141720]">
            <Search className="h-6 w-6 text-white/40" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold uppercase tracking-wide text-white">
            No encontramos prendas con esos filtros
          </h2>
          <p className="mt-2 max-w-md text-sm text-white/60">
            Prueba ampliando el rango de precio, seleccionando otra talla o limpiando tu búsqueda para ver toda la colección disponible.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn-volt mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-3 text-sm uppercase tracking-wider"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div
          className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 transition-opacity duration-200 ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
