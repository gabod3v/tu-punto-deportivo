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
import {
  ALL_SUBCATEGORIES,
  CATEGORIES,
  CATEGORY_TREE,
  SIZES,
  type CategoryName,
} from "@/lib/format";
import type { MappedBrand } from "@/modules/db/mappers";
import { ProductCard, type StoreProduct } from "@/components/store/ProductCard";

export interface CatalogInitialFilters {
  q: string;
  brand: string;
  category: string;
  subcategory: string;
  size: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

interface CatalogClientProps {
  initialProducts: StoreProduct[];
  initialBrands: MappedBrand[];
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

function isCategoryName(value: string): value is CategoryName {
  return value in CATEGORY_TREE;
}

function buildQueryParams(filters: CatalogInitialFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.brand && filters.brand !== "Todas") {
    params.set("brand", filters.brand);
  }
  if (filters.category && filters.category !== "Todas") {
    params.set("category", filters.category);
  }
  if (filters.subcategory && filters.subcategory !== "Todas") {
    params.set("subcategory", filters.subcategory);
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
  initialBrands,
  initialFilters,
}: CatalogClientProps) {
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [q, setQ] = useState(initialFilters.q);
  const [brand, setBrand] = useState(initialFilters.brand || "Todas");
  const [category, setCategory] = useState(initialFilters.category || "Todas");
  const [subcategory, setSubcategory] = useState(
    initialFilters.subcategory || "Todas"
  );
  const [size, setSize] = useState(initialFilters.size || "Todas");
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
  const [sort, setSort] = useState(initialFilters.sort || "featured");

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFirstRenderRef = useRef(true);
  const skipNextFetchRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const initialFiltersKey = JSON.stringify(initialFilters);
  const prevInitialFiltersKeyRef = useRef(initialFiltersKey);

  // Sync local filter state when navigating via Navbar/Footer links while already on /tienda
  useEffect(() => {
    if (prevInitialFiltersKeyRef.current === initialFiltersKey) return;
    prevInitialFiltersKeyRef.current = initialFiltersKey;
    skipNextFetchRef.current = true;

    setProducts(initialProducts);
    setQ(initialFilters.q);
    setBrand(initialFilters.brand || "Todas");
    setCategory(initialFilters.category || "Todas");
    setSubcategory(initialFilters.subcategory || "Todas");
    setSize(initialFilters.size || "Todas");
    setMinPrice(initialFilters.minPrice);
    setMaxPrice(initialFilters.maxPrice);
    setSort(initialFilters.sort || "featured");
    setErrorMessage(null);
    setLoading(false);
  }, [initialFiltersKey, initialFilters, initialProducts]);

  const availableSubcategories = useMemo<readonly string[]>(() => {
    if (category !== "Todas" && isCategoryName(category)) {
      return CATEGORY_TREE[category];
    }
    return ALL_SUBCATEGORIES;
  }, [category]);

  const activeBrandRecord = useMemo(
    () => initialBrands.find((b) => b.slug === brand) ?? null,
    [initialBrands, brand]
  );

  const activeFilters = useMemo<CatalogInitialFilters>(
    () => ({ q, brand, category, subcategory, size, minPrice, maxPrice, sort }),
    [q, brand, category, subcategory, size, minPrice, maxPrice, sort]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (q.trim()) count += 1;
    if (brand !== "Todas") count += 1;
    if (category !== "Todas") count += 1;
    if (subcategory !== "Todas") count += 1;
    if (size !== "Todas") count += 1;
    if (minPrice.trim() || maxPrice.trim()) count += 1;
    return count;
  }, [q, brand, category, subcategory, size, minPrice, maxPrice]);

  const hasActiveFilters = Boolean(
    activeFilterCount > 0 || sort !== "featured"
  );

  const dynamicHeading = useMemo(() => {
    const parts: string[] = [];
    if (activeBrandRecord) {
      parts.push(activeBrandRecord.name);
    } else if (brand !== "Todas") {
      parts.push(brand);
    }
    if (category !== "Todas") {
      parts.push(category);
    }
    if (subcategory !== "Todas") {
      parts.push(subcategory);
    }
    return parts.length > 0 ? parts.join(" · ") : "Catálogo";
  }, [activeBrandRecord, brand, category, subcategory]);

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
        throw new Error(
          "No pudimos actualizar el catálogo. Intenta nuevamente."
        );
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

    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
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

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    if (nextCategory === "Todas") return;
    if (subcategory !== "Todas" && isCategoryName(nextCategory)) {
      const validSubs: readonly string[] = CATEGORY_TREE[nextCategory];
      if (!validSubs.includes(subcategory)) {
        setSubcategory("Todas");
      }
    }
  };

  const handleClearFilters = () => {
    setQ("");
    setBrand("Todas");
    setCategory("Todas");
    setSubcategory("Todas");
    setSize("Todas");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

  return (
    <div>
      {/* Clean Editorial Top Bar */}
      <header className="flex flex-col gap-4 border-b border-[var(--tpd-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--brand-secondary-text)" }}
          >
            Tienda multimarca · Stock en tiempo real
          </p>
          <h1 className="mt-1.5 flex flex-wrap items-baseline gap-2.5 text-3xl font-semibold tracking-tight text-[var(--tpd-text)] sm:text-4xl">
            <span>{dynamicHeading}</span>
            <span
              aria-live="polite"
              className="text-xl font-normal tabular-nums text-[var(--tpd-text-subtle)] sm:text-2xl"
            >
              ({products.length})
            </span>
          </h1>
        </div>

        {/* Right controls: Mobile filter toggle + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          {loading ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--tpd-text-muted)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Actualizando...
            </span>
          ) : null}

          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            aria-controls="catalog-filter-sidebar"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--tpd-text)] transition-colors hover:border-[var(--tpd-text)] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{mobileFiltersOpen ? "Ocultar filtros" : "Filtros"}</span>
            {activeFilterCount > 0 ? (
              <span
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[2px] px-1.5 text-[11px] font-bold"
                style={{
                  backgroundColor: "var(--brand-accent)",
                  color: "var(--brand-accent-fg)",
                }}
              >
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="catalog-sort"
              className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.1em] text-[var(--tpd-text-muted)]"
            >
              Ordenar por
            </label>
            <div className="relative">
              <select
                id="catalog-sort"
                name="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="min-h-[44px] appearance-none rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] pl-4 pr-9 text-sm font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--tpd-text)] focus:border-[var(--brand-accent)] focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[var(--tpd-surface)] text-[var(--tpd-text)]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tpd-text-muted)]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Two-column Catalog Layout: Sticky left filter sidebar + 3-col product grid */}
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
              className="rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5 lg:border-0 lg:bg-transparent lg:p-0"
            >
              {/* Search input */}
              <div className="pb-6">
                <label
                  htmlFor="catalog-search"
                  className="mb-2.5 block text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]"
                >
                  Buscar
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tpd-text-subtle)]"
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
                    placeholder="Marca, prenda, color..."
                    className="min-h-[46px] w-full rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] pl-10 pr-9 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                  {q ? (
                    <button
                      type="button"
                      onClick={() => setQ("")}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Brand section */}
              {initialBrands.length > 0 ? (
                <fieldset className="border-t border-[var(--tpd-border)] py-6">
                  <legend className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                    Marca
                  </legend>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      aria-pressed={brand === "Todas"}
                      onClick={() => setBrand("Todas")}
                      className={`flex min-h-[38px] w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-sm transition-colors ${
                        brand === "Todas"
                          ? "bg-[var(--tpd-tile)] font-semibold text-[var(--tpd-text)]"
                          : "text-[var(--tpd-text-muted)] hover:bg-[var(--tpd-surface)] hover:text-[var(--tpd-text)]"
                      }`}
                    >
                      <span>Todas las marcas</span>
                      {brand === "Todas" ? (
                        <span
                          className="h-1.5 w-1.5 rounded-[1px]"
                          style={{ backgroundColor: "var(--brand-secondary)" }}
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>

                    {initialBrands.map((item) => {
                      const active = brand === item.slug;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBrand(item.slug)}
                          className={`flex min-h-[38px] w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-sm transition-colors ${
                            active
                              ? "bg-[var(--tpd-tile)] font-semibold text-[var(--tpd-text)]"
                              : "text-[var(--tpd-text-muted)] hover:bg-[var(--tpd-surface)] hover:text-[var(--tpd-text)]"
                          }`}
                        >
                          <span>{item.name}</span>
                          <span
                            className={`text-xs tabular-nums ${
                              active
                                ? "font-semibold text-[var(--tpd-text)]"
                                : "text-[var(--tpd-text-subtle)]"
                            }`}
                          >
                            {item.productCount ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ) : null}

              {/* Category section */}
              <fieldset className="border-t border-[var(--tpd-border)] py-6">
                <legend className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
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
                        onClick={() => handleCategoryChange(item)}
                        className={`flex min-h-[38px] w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-sm transition-colors ${
                          active
                            ? "bg-[var(--tpd-tile)] font-semibold text-[var(--tpd-text)]"
                            : "text-[var(--tpd-text-muted)] hover:bg-[var(--tpd-surface)] hover:text-[var(--tpd-text)]"
                        }`}
                      >
                        <span>{item}</span>
                        {active ? (
                          <span
                            className="h-1.5 w-1.5 rounded-[1px]"
                            style={{ backgroundColor: "var(--brand-secondary)" }}
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Subcategory section */}
              <fieldset className="border-t border-[var(--tpd-border)] py-6">
                <legend className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                  Subcategoría
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={subcategory === "Todas"}
                    onClick={() => setSubcategory("Todas")}
                    className={`min-h-[34px] rounded-[2px] border px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                      subcategory === "Todas"
                        ? ""
                        : "border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)] hover:border-[var(--tpd-border-strong)] hover:text-[var(--tpd-text)]"
                    }`}
                    style={
                      subcategory === "Todas"
                        ? {
                            backgroundColor: "var(--brand-accent)",
                            color: "var(--brand-accent-fg)",
                            borderColor: "var(--brand-accent)",
                          }
                        : undefined
                    }
                  >
                    Todas
                  </button>

                  {availableSubcategories.map((sub) => {
                    const active = subcategory === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSubcategory(sub)}
                        className={`min-h-[34px] rounded-[2px] border px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                          active
                            ? ""
                            : "border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)] hover:border-[var(--tpd-border-strong)] hover:text-[var(--tpd-text)]"
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: "var(--brand-accent)",
                                color: "var(--brand-accent-fg)",
                                borderColor: "var(--brand-accent)",
                              }
                            : undefined
                        }
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Size section */}
              <fieldset className="border-t border-[var(--tpd-border)] py-6">
                <legend className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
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
                        className={`min-h-[40px] rounded-[2px] border px-2 py-1.5 text-center text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                          item === "Todas" ? "col-span-3" : ""
                        } ${
                          active
                            ? ""
                            : "border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)] hover:border-[var(--tpd-border-strong)] hover:text-[var(--tpd-text)]"
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: "var(--brand-accent)",
                                color: "var(--brand-accent-fg)",
                                borderColor: "var(--brand-accent)",
                              }
                            : undefined
                        }
                      >
                        {item === "Todas" ? "Todas las tallas" : item}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Price section */}
              <fieldset className="border-t border-[var(--tpd-border)] py-6">
                <legend className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                  Precio (USD)
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="catalog-min-price"
                      className="mb-1 block text-xs text-[var(--tpd-text-muted)]"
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
                      className="min-h-[46px] w-full rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3 text-base tabular-nums text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:border-[var(--brand-accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="catalog-max-price"
                      className="mb-1 block text-xs text-[var(--tpd-text-muted)]"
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
                      className="min-h-[46px] w-full rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3 text-base tabular-nums text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:border-[var(--brand-accent)] focus:outline-none"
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
                        className={`min-h-[34px] rounded-[2px] border px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                          active
                            ? ""
                            : "border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)] hover:border-[var(--tpd-border-strong)] hover:text-[var(--tpd-text)]"
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: "var(--brand-accent)",
                                color: "var(--brand-accent-fg)",
                                borderColor: "var(--brand-accent)",
                              }
                            : undefined
                        }
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Reset filters */}
              {hasActiveFilters ? (
                <div className="border-t border-[var(--tpd-border)] pt-5">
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
              <span className="font-bold uppercase tracking-[0.1em] text-[var(--tpd-text-subtle)]">
                Activos:
              </span>
              {brand !== "Todas" ? (
                <button
                  type="button"
                  onClick={() => setBrand("Todas")}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-3 py-1 font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                >
                  <span>Marca: {activeBrandRecord?.name ?? brand}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {category !== "Todas" ? (
                <button
                  type="button"
                  onClick={() => handleCategoryChange("Todas")}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-3 py-1 font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                >
                  <span>{category}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {subcategory !== "Todas" ? (
                <button
                  type="button"
                  onClick={() => setSubcategory("Todas")}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-3 py-1 font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                >
                  <span>{subcategory}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {size !== "Todas" ? (
                <button
                  type="button"
                  onClick={() => setSize("Todas")}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-3 py-1 font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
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
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-3 py-1 font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                >
                  <span>
                    Precio: ${minPrice || "0"} –{" "}
                    {maxPrice ? `$${maxPrice}` : "∞"}
                  </span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              {q.trim() ? (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-3 py-1 font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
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
              className="mb-6 rounded-[2px] border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {errorMessage}
            </div>
          ) : null}

          {/* Product grid or empty state */}
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)]">
                <Search
                  className="h-5 w-5 text-[var(--tpd-text-muted)]"
                  aria-hidden="true"
                />
              </div>
              <h2 className="mt-5 text-2xl font-medium tracking-tight text-[var(--tpd-text)]">
                No encontramos productos con esos filtros
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--tpd-text-muted)]">
                Prueba cambiando la marca, categoría o rango de precio para ver
                toda la colección multimarca disponible.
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
