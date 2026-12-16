"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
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

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFirstRenderRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeFilters = useMemo<CatalogInitialFilters>(
    () => ({ q, category, size, minPrice, maxPrice, sort }),
    [q, category, size, minPrice, maxPrice, sort]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (q.trim()) count += 1;
    if (category !== "Todas") count += 1;
    if (size !== "Todas") count += 1;
    if (minPrice.trim() || maxPrice.trim()) count += 1;
    return count;
  }, [q, category, size, minPrice, maxPrice]);

  const hasActiveFilters = Boolean(activeFilterCount > 0 || sort !== "featured");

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
    <div>
      {/* Clean Nike.com Editorial Top Bar */}
      <header className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
            Colección técnica · Stock en tiempo real
          </p>
          <h1 className="mt-1.5 flex items-baseline gap-2.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            <span>{category === "Todas" ? "Catálogo" : category}</span>
            <span
              aria-live="polite"
              className="text-xl font-normal tabular-nums text-neutral-500 sm:text-2xl"
            >
              ({products.length})
            </span>
          </h1>
        </div>

        {/* Right controls: Mobile filter toggle + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          {loading ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Actualizando...
            </span>
          ) : null}

          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            aria-controls="catalog-filter-sidebar"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/40 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{mobileFiltersOpen ? "Ocultar filtros" : "Filtros"}</span>
            {activeFilterCount > 0 ? (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold text-[#080808]">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="catalog-sort"
              className="text-sm text-neutral-400 whitespace-nowrap"
            >
              Ordenar por
            </label>
            <div className="relative">
              <select
                id="catalog-sort"
                name="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="min-h-[44px] appearance-none rounded-full border border-white/[0.12] bg-[#141414] pl-4 pr-9 text-sm font-medium text-white transition-colors hover:border-white/30 focus:border-white focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[#141414] text-white"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Two-column Nike Catalog Layout: Sticky left filter sidebar + 3-col product grid */}
      <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-12">
        {/* Left Sticky Sidebar Filters */}
        <aside
          id="catalog-filter-sidebar"
          className={`w-full shrink-0 lg:sticky lg:top-24 lg:block lg:w-64 ${
            mobileFiltersOpen ? "block" : "hidden"
          }`}
        >
          <search aria-label="Buscar y filtrar productos del catálogo">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void fetchCatalog(activeFilters);
              }}
              className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 lg:border-0 lg:bg-transparent lg:p-0"
            >
              {/* Search input */}
              <div className="pb-6">
                <label
                  htmlFor="catalog-search"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-neutral-400"
                >
                  Buscar
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
                    aria-hidden="true"
                  />
                  <input
                    id="catalog-search"
                    name="q"
                    type="search"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Prenda, color..."
                    className="min-h-[48px] w-full rounded-xl border border-white/[0.12] bg-[#181818] pl-10 pr-9 text-base text-white placeholder:text-neutral-500 transition-colors focus:border-white focus:outline-none"
                  />
                  {q ? (
                    <button
                      type="button"
                      onClick={() => setQ("")}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Category section */}
              <fieldset className="border-t border-white/[0.08] py-6">
                <legend className="mb-3 text-sm font-medium text-white">
                  Categoría
                </legend>
                <div className="flex flex-col gap-1">
                  {(["Todas", ...CATEGORIES] as const).map((item) => {
                    const active = category === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(item)}
                        className={`flex min-h-[38px] w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                          active
                            ? "bg-white/[0.08] font-medium text-white"
                            : "text-neutral-400 hover:bg-white/[0.04] hover:text-white"
                        }`}
                      >
                        <span>{item}</span>
                        {active ? (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-white"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Size section */}
              <fieldset className="border-t border-white/[0.08] py-6">
                <legend className="mb-3 text-sm font-medium text-white">
                  Talla disponible
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {(["Todas", ...SIZES] as const).map((item) => {
                    const active = size === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSize(item)}
                        className={`min-h-[40px] rounded-lg border px-2 py-1.5 text-center text-xs font-medium transition-colors ${
                          item === "Todas" ? "col-span-3" : ""
                        } ${
                          active
                            ? "border-white bg-white text-[#080808]"
                            : "border-white/[0.12] bg-[#141414] text-neutral-300 hover:border-white/40 hover:text-white"
                        }`}
                      >
                        {item === "Todas" ? "Todas las tallas" : item}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Price section */}
              <fieldset className="border-t border-white/[0.08] py-6">
                <legend className="mb-3 text-sm font-medium text-white">
                  Precio (USD)
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="catalog-min-price"
                      className="mb-1 block text-xs text-neutral-400"
                    >
                      Mínimo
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
                      className="min-h-[48px] w-full rounded-xl border border-white/[0.12] bg-[#181818] px-3 text-base tabular-nums text-white placeholder:text-neutral-500 transition-colors focus:border-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="catalog-max-price"
                      className="mb-1 block text-xs text-neutral-400"
                    >
                      Máximo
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
                      className="min-h-[48px] w-full rounded-xl border border-white/[0.12] bg-[#181818] px-3 text-base tabular-nums text-white placeholder:text-neutral-500 transition-colors focus:border-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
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
                        className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-white bg-white text-[#080808]"
                            : "border-white/[0.12] bg-[#141414] text-neutral-300 hover:border-white/35 hover:text-white"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Reset filters */}
              {hasActiveFilters ? (
                <div className="border-t border-white/[0.08] pt-5">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="btn-nike-outline inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Limpiar filtros
                  </button>
                </div>
              ) : null}
            </form>
          </search>
        </aside>

        {/* Right Product Grid Column */}
        <div className="min-w-0 flex-1">
          {/* Active filters summary chips */}
          {activeFilterCount > 0 ? (
            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-neutral-500">Activos:</span>
              {category !== "Todas" ? (
                <button
                  type="button"
                  onClick={() => setCategory("Todas")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 py-1 text-neutral-200 transition-colors hover:border-white/40"
                >
                  <span>{category}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {size !== "Todas" ? (
                <button
                  type="button"
                  onClick={() => setSize("Todas")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 py-1 text-neutral-200 transition-colors hover:border-white/40"
                >
                  <span>Talla {size}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {minPrice.trim() || maxPrice.trim() ? (
                <button
                  type="button"
                  onClick={() => {
                    setMinPrice("");
                    setMaxPrice("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 py-1 text-neutral-200 transition-colors hover:border-white/40"
                >
                  <span>
                    Precio: ${minPrice || "0"} – {maxPrice ? `$${maxPrice}` : "∞"}
                  </span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {q.trim() ? (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 py-1 text-neutral-200 transition-colors hover:border-white/40"
                >
                  <span>&ldquo;{q.trim()}&rdquo;</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Error alert */}
          {errorMessage ? (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {errorMessage}
            </div>
          ) : null}

          {/* Product grid or empty state */}
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111111] px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.12] bg-[#181818]">
                <Search className="h-5 w-5 text-neutral-400" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-2xl font-medium tracking-tight text-white">
                No encontramos prendas con esos filtros
              </h2>
              <p className="mt-2 max-w-md text-sm text-neutral-400">
                Prueba ampliando el rango de precio, seleccionando otra talla o limpiando tu búsqueda para ver toda la colección disponible.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn-nike mt-7 inline-flex min-h-[48px] items-center gap-2 px-6 py-3 text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-x-5 gap-y-10 transition-opacity duration-200 sm:grid-cols-2 xl:grid-cols-3 ${
                loading ? "opacity-55" : "opacity-100"
              }`}
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
