"use client";

import {
  type FocusEvent,
  type FormEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { CATEGORIES, CATEGORY_TREE, type CategoryName } from "@/lib/format";
import {
  DEFAULT_STORE_CONFIG,
  type MappedStoreConfig,
} from "@/modules/settings/types";

interface NavBrand {
  slug: string;
  name: string;
  tagline?: string;
}

const FALLBACK_BRANDS: NavBrand[] = [
  { slug: "nike", name: "Nike" },
  { slug: "adidas", name: "Adidas" },
  { slug: "puma", name: "Puma" },
  { slug: "under-armour", name: "Under Armour" },
  { slug: "new-balance", name: "New Balance" },
  { slug: "on-cloud", name: "On Cloud" },
];

type DropdownKey = CategoryName | "Marcas";

function buildCategoryHref(category: string, subcategory?: string): string {
  const params = new URLSearchParams();
  params.set("category", category);
  if (subcategory) {
    params.set("subcategory", subcategory);
  }
  return `/tienda?${params.toString()}`;
}

export function BrandEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2.2 19.6L14.5 2.4H21.4L13.1 14.1H33.8L30.2 19.6H2.2Z"
        fill="currentColor"
      />
      <path
        d="M23.6 2.4H33.8L30.9 6.6H20.7L23.6 2.4Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
    </svg>
  );
}

export function Navbar({
  storeConfig,
}: {
  storeConfig?: MappedStoreConfig;
}) {
  const config = storeConfig ?? DEFAULT_STORE_CONFIG;
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const { itemCount, openCart } = useCart();

  const [brands, setBrands] = useState<NavBrand[]>(FALLBACK_BRANDS);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const [pinnedDropdown, setPinnedDropdown] = useState<DropdownKey | null>(
    null
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpandedCategory, setMobileExpandedCategory] =
    useState<CategoryName | null>("Partes de arriba");
  const [searchQuery, setSearchQuery] = useState("");

  const desktopNavRef = useRef<HTMLElement | null>(null);

  const closeAllMenus = useCallback(() => {
    setOpenDropdown(null);
    setPinnedDropdown(null);
    setMobileOpen(false);
  }, []);

  // Load live brands from API while keeping instant fallback
  useEffect(() => {
    let active = true;
    fetch("/api/brands", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { brands?: NavBrand[] } | null) => {
        if (active && data?.brands && data.brands.length > 0) {
          setBrands(data.brands);
        }
      })
      .catch(() => {
        // Keep canonical fallback brands silently
      });
    return () => {
      active = false;
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    closeAllMenus();
  }, [pathname, closeAllMenus]);

  // Close on Escape and outside pointer down
  useEffect(() => {
    if (!openDropdown && !mobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setPinnedDropdown(null);
        setMobileOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        openDropdown &&
        desktopNavRef.current &&
        !desktopNavRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
        setPinnedDropdown(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [openDropdown, mobileOpen]);

  const handlePointerEnter = (
    key: DropdownKey,
    event: PointerEvent<HTMLLIElement>
  ) => {
    if (event.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    setOpenDropdown(key);
  };

  const handlePointerLeave = (
    key: DropdownKey,
    event: PointerEvent<HTMLLIElement>
  ) => {
    if (event.pointerType === "touch") return;
    if (pinnedDropdown === key) return;
    setOpenDropdown((current) => (current === key ? null : current));
  };

  const handleTriggerClick = (key: DropdownKey) => {
    if (openDropdown === key && pinnedDropdown === key) {
      setOpenDropdown(null);
      setPinnedDropdown(null);
    } else {
      setOpenDropdown(key);
      setPinnedDropdown(key);
    }
  };

  const handleItemBlur = (
    key: DropdownKey,
    event: FocusEvent<HTMLLIElement>
  ) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (nextFocused && !event.currentTarget.contains(nextFocused)) {
      if (openDropdown === key) {
        setOpenDropdown(null);
        setPinnedDropdown(null);
      }
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    closeAllMenus();
    if (trimmed) {
      router.push(`/tienda?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/tienda");
    }
  };

  const firstName = user?.name ? user.name.trim().split(" ")[0] : null;
  const isAdmin = user?.role === "ADMIN";
  const showGuestPromo = !loading && !user;

  return (
    <>
      {/* 1. Top Utility Bar (Controlled by colorBarraSuperior / --tpd-topbar-*) */}
      <div
        className="hidden h-9 items-center border-b border-[var(--tpd-border)] text-[12px] md:flex"
        style={{
          backgroundColor: "var(--tpd-topbar-bg)",
          color: "var(--tpd-topbar-fg)",
        }}
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 lg:px-10">
          <p
            className="flex items-center gap-2 font-medium tracking-[0.04em]"
            style={{ color: "var(--tpd-topbar-muted)" }}
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: "var(--brand-secondary)" }}
            />
            <span>
              {config.storeName} · {config.tagline}
            </span>
          </p>

          <div className="flex items-center gap-3 font-medium">
            <Link
              href="/tienda"
              className="text-[var(--tpd-topbar-muted)] transition-colors hover:text-[var(--tpd-topbar-fg)]"
            >
              Tienda
            </Link>

            {isAdmin ? (
              <>
                <span aria-hidden="true" className="opacity-25">
                  |
                </span>
                <Link
                  href="/admin"
                  aria-current={
                    pathname.startsWith("/admin") ? "page" : undefined
                  }
                  className={`transition-colors hover:text-[var(--tpd-topbar-fg)] ${
                    pathname.startsWith("/admin")
                      ? "font-semibold text-[var(--tpd-topbar-fg)]"
                      : "text-[var(--tpd-topbar-muted)]"
                  }`}
                >
                  Panel Admin
                </Link>
              </>
            ) : null}

            <span aria-hidden="true" className="opacity-25">
              |
            </span>

            {loading ? (
              <span style={{ color: "var(--tpd-topbar-muted)" }}>Cuenta</span>
            ) : user ? (
              <Link
                href="/cuenta"
                aria-current={pathname === "/cuenta" ? "page" : undefined}
                className={`transition-colors hover:text-[var(--tpd-topbar-fg)] ${
                  pathname === "/cuenta"
                    ? "font-semibold text-[var(--tpd-topbar-fg)]"
                    : "text-[var(--tpd-topbar-muted)]"
                }`}
              >
                {firstName ? `Mi cuenta (${firstName})` : "Mi cuenta"}
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/registro"
                  aria-current={pathname === "/registro" ? "page" : undefined}
                  className="text-[var(--tpd-topbar-muted)] transition-colors hover:text-[var(--tpd-topbar-fg)]"
                >
                  Únete
                </Link>
                <span aria-hidden="true" className="opacity-25">
                  |
                </span>
                <Link
                  href="/login"
                  aria-current={pathname === "/login" ? "page" : undefined}
                  className="text-[var(--tpd-topbar-muted)] transition-colors hover:text-[var(--tpd-topbar-fg)]"
                >
                  Iniciar sesión
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Sticky Main Navigation Bar */}
      <header
        className="sticky top-0 z-40 border-b border-[var(--tpd-border)] text-[var(--tpd-text)] backdrop-blur-md"
        style={{ backgroundColor: "var(--tpd-header-bg)" }}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Left: Custom Logo or Geometric Athletic Emblem + Short Name */}
          <Link
            href="/"
            aria-label={`${config.storeName} - Inicio`}
            aria-current={pathname === "/" ? "page" : undefined}
            className="group inline-flex shrink-0 items-center gap-2.5 text-[var(--tpd-text)] focus-visible:rounded-sm"
          >
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.storeName}
                className="h-7 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <BrandEmblem className="h-5 w-8 text-[var(--tpd-text)] transition-opacity duration-200 group-hover:opacity-75" />
            )}
            <span className="font-display text-xl font-extrabold uppercase tracking-[0.12em] text-[var(--tpd-text)] sm:text-[1.35rem]">
              {config.shortName}
            </span>
          </Link>

          {/* Center: Accessible Multi-Brand & 2-Level Taxonomy Dropdowns */}
          <nav
            ref={desktopNavRef}
            aria-label="Navegación principal"
            className="hidden items-center lg:flex"
          >
            <ul className="flex items-center gap-5 xl:gap-6">
              {CATEGORIES.map((category) => {
                const isOpen = openDropdown === category;
                const panelId = `nav-panel-${category
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`;
                const subcategories = CATEGORY_TREE[category];

                return (
                  <li
                    key={category}
                    className="relative"
                    onPointerEnter={(e) => handlePointerEnter(category, e)}
                    onPointerLeave={(e) => handlePointerLeave(category, e)}
                    onBlur={(e) => handleItemBlur(category, e)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleTriggerClick(category)}
                      className={`relative inline-flex h-16 items-center gap-1.5 text-[14px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[var(--brand-accent)] after:transition-transform after:duration-200 xl:text-[15px] ${
                        isOpen
                          ? "text-[var(--tpd-text)] after:scale-x-100"
                          : "text-[var(--tpd-text-muted)] hover:text-[var(--tpd-text)] after:scale-x-0 hover:after:scale-x-100"
                      }`}
                    >
                      <span>{category}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[var(--tpd-text-subtle)] transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[var(--tpd-text)]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen ? (
                      <div
                        id={panelId}
                        className="absolute left-0 top-full z-50 min-w-[16rem] pt-1"
                      >
                        <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-3 shadow-2xl backdrop-blur-xl">
                          <p className="px-3 pb-2 pt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                            {category}
                          </p>
                          <ul className="space-y-0.5">
                            {subcategories.map((sub) => (
                              <li key={sub}>
                                <Link
                                  href={buildCategoryHref(category, sub)}
                                  onClick={closeAllMenus}
                                  className="block rounded-xl px-3 py-2 text-sm text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
                                >
                                  {sub}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-2 border-t border-[var(--tpd-border)] pt-2">
                            <Link
                              href={buildCategoryHref(category)}
                              onClick={closeAllMenus}
                              className="block rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
                            >
                              Ver todo en {category}
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}

              {/* Marcas dropdown */}
              <li
                className="relative"
                onPointerEnter={(e) => handlePointerEnter("Marcas", e)}
                onPointerLeave={(e) => handlePointerLeave("Marcas", e)}
                onBlur={(e) => handleItemBlur("Marcas", e)}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === "Marcas"}
                  aria-controls="nav-panel-marcas"
                  onClick={() => handleTriggerClick("Marcas")}
                  className={`relative inline-flex h-16 items-center gap-1.5 text-[14px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[var(--brand-accent)] after:transition-transform after:duration-200 xl:text-[15px] ${
                    openDropdown === "Marcas"
                      ? "text-[var(--tpd-text)] after:scale-x-100"
                      : "text-[var(--tpd-text-muted)] hover:text-[var(--tpd-text)] after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  <span>Marcas</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[var(--tpd-text-subtle)] transition-transform duration-200 ${
                      openDropdown === "Marcas"
                        ? "rotate-180 text-[var(--tpd-text)]"
                        : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {openDropdown === "Marcas" ? (
                  <div
                    id="nav-panel-marcas"
                    className="absolute right-0 top-full z-50 min-w-[18rem] pt-1"
                  >
                    <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-3 shadow-2xl backdrop-blur-xl">
                      <p className="px-3 pb-2 pt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                        Distribuidora oficial
                      </p>
                      <ul className="grid grid-cols-1 gap-0.5">
                        {brands.map((brand) => (
                          <li key={brand.slug}>
                            <Link
                              href={`/tienda?brand=${encodeURIComponent(
                                brand.slug
                              )}`}
                              onClick={closeAllMenus}
                              className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
                            >
                              <span>{brand.name}</span>
                              <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--tpd-text-subtle)]">
                                Ver
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 border-t border-[var(--tpd-border)] pt-2">
                        <Link
                          href="/tienda"
                          onClick={closeAllMenus}
                          className="block rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
                        >
                          Ver todo el catálogo
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            </ul>
          </nav>

          {/* Right: Pill Search, Account, Bag, Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <search className="hidden md:block">
              <form
                onSubmit={handleSearchSubmit}
                className="group flex h-10 w-48 items-center rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-tile)] pl-1.5 pr-3.5 transition-colors hover:border-[var(--tpd-border-strong)] focus-within:border-[var(--tpd-border-strong)] xl:w-56"
              >
                <button
                  type="submit"
                  aria-label="Buscar en tienda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
                <label htmlFor="desktop-navbar-search" className="sr-only">
                  Buscar marca o prenda
                </label>
                <input
                  id="desktop-navbar-search"
                  type="search"
                  name="q"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar marca o prenda..."
                  className="w-full bg-transparent text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] focus:outline-none"
                />
              </form>
            </search>

            <Link
              href={user ? "/cuenta" : "/login"}
              aria-label={
                user
                  ? `Mi cuenta (${user.name})`
                  : `Iniciar sesión en ${config.storeName}`
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
            >
              <User className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir bolsa de compras (${itemCount} ${
                itemCount === 1 ? "artículo" : "artículos"
              })`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
            >
              <ShoppingBag
                className="h-[1.2rem] w-[1.2rem]"
                aria-hidden="true"
              />
              {itemCount > 0 ? (
                <span
                  className="absolute right-0.5 top-0.5 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none tabular-nums"
                  style={{
                    backgroundColor: "var(--brand-accent)",
                    color: "var(--brand-accent-fg)",
                  }}
                >
                  {itemCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                mobileOpen ? "Cerrar menú" : "Abrir menú de navegación"
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen ? (
          <div
            id="mobile-nav-drawer"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-4 pb-8 pt-4 text-[var(--tpd-text)] lg:hidden"
          >
            <search className="mb-5 md:hidden">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-11 items-center rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-tile)] pl-2 pr-4 focus-within:border-[var(--tpd-border-strong)]"
              >
                <button
                  type="submit"
                  aria-label="Buscar en tienda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--tpd-text-muted)]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
                <label htmlFor="mobile-navbar-search" className="sr-only">
                  Buscar marca o prenda
                </label>
                <input
                  id="mobile-navbar-search"
                  type="search"
                  name="q"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar marca o prenda..."
                  className="w-full bg-transparent text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] focus:outline-none"
                />
              </form>
            </search>

            <nav aria-label="Navegación móvil" className="space-y-6">
              {/* Categories & Subcategories */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                  Categorías
                </p>
                <ul className="divide-y divide-[var(--tpd-border)] border-y border-[var(--tpd-border)]">
                  {CATEGORIES.map((category) => {
                    const isExpanded = mobileExpandedCategory === category;
                    const subListId = `mobile-sub-${category
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`;
                    return (
                      <li key={category}>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={subListId}
                          onClick={() =>
                            setMobileExpandedCategory((prev) =>
                              prev === category ? null : category
                            )
                          }
                          className="flex w-full items-center justify-between py-3.5 text-left text-base font-medium text-[var(--tpd-text)]"
                        >
                          <span>{category}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-[var(--tpd-text-subtle)] transition-transform duration-200 ${
                              isExpanded ? "rotate-180 text-[var(--tpd-text)]" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isExpanded ? (
                          <ul
                            id={subListId}
                            className="space-y-1 pb-3 pl-3"
                          >
                            {CATEGORY_TREE[category].map((sub) => (
                              <li key={sub}>
                                <Link
                                  href={buildCategoryHref(category, sub)}
                                  onClick={closeAllMenus}
                                  className="block rounded-lg px-2 py-2 text-sm text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
                                >
                                  {sub}
                                </Link>
                              </li>
                            ))}
                            <li>
                              <Link
                                href={buildCategoryHref(category)}
                                onClick={closeAllMenus}
                                className="block rounded-lg px-2 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
                              >
                                Ver todo en {category}
                              </Link>
                            </li>
                          </ul>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Brands */}
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                  Marcas
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {brands.map((brand) => (
                    <Link
                      key={brand.slug}
                      href={`/tienda?brand=${encodeURIComponent(brand.slug)}`}
                      onClick={closeAllMenus}
                      className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] px-3.5 py-2.5 text-sm font-medium text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
                <Link
                  href="/tienda"
                  onClick={closeAllMenus}
                  className="mt-3 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--tpd-text-muted)] underline underline-offset-4 hover:text-[var(--tpd-text)]"
                >
                  Ver todo el catálogo
                </Link>
              </div>

              {isAdmin ? (
                <div className="border-t border-[var(--tpd-border)] pt-4">
                  <Link
                    href="/admin"
                    onClick={closeAllMenus}
                    className="block py-2 text-sm font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                  >
                    Panel Admin
                  </Link>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 border-t border-[var(--tpd-border)] pt-5">
                {user ? (
                  <Link
                    href="/cuenta"
                    onClick={closeAllMenus}
                    className="btn-nike inline-flex items-center justify-center px-6 py-2.5 text-sm"
                  >
                    Mi cuenta ({firstName ?? user.name})
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/registro"
                      onClick={closeAllMenus}
                      className="btn-nike inline-flex items-center justify-center px-6 py-2.5 text-sm"
                    >
                      Únete
                    </Link>
                    <Link
                      href="/login"
                      onClick={closeAllMenus}
                      className="btn-nike-outline inline-flex items-center justify-center px-6 py-2.5 text-sm"
                    >
                      Iniciar sesión
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      {/* 3. Guest-Only Editorial Promo Strip (hidden once authenticated) */}
      {showGuestPromo ? (
        <div
          className="border-b border-[var(--tpd-border)] px-4 py-2.5 text-center text-xs"
          style={{
            backgroundColor: "var(--tpd-topbar-bg)",
            color: "var(--tpd-topbar-muted)",
          }}
        >
          <span>
            Crea tu cuenta y activa{" "}
            <strong
              className="font-semibold"
              style={{ color: "var(--tpd-topbar-fg)" }}
            >
              10 % OFF
            </strong>{" "}
            con{" "}
            <strong
              className="font-mono font-semibold"
              style={{ color: "var(--tpd-topbar-fg)" }}
            >
              BIENVENIDA10
            </strong>{" "}
            · Envío gratis sobre $100 USD con{" "}
            <strong
              className="font-mono font-semibold"
              style={{ color: "var(--tpd-topbar-fg)" }}
            >
              ENVIOGRATIS
            </strong>
          </span>{" "}
          <Link
            href="/registro"
            className="ml-1.5 font-medium underline underline-offset-4 transition-opacity hover:opacity-80"
            style={{ color: "var(--tpd-topbar-fg)" }}
          >
            Crear cuenta
          </Link>
        </div>
      ) : null}
    </>
  );
}
