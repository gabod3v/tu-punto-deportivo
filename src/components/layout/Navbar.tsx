"use client";

import {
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
  ArrowRight,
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

interface MegaMenuDropCard {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  imageUrl: string;
  imageAlt: string;
}

const MEGA_MENU_DROPS: Record<DropdownKey, MegaMenuDropCard> = {
  "Partes de arriba": {
    eyebrow: "Drop Destacado",
    title: "INGENIERÍA TÉRMICA",
    description: "Chaquetas técnicas, sudaderas y compresión de alto desempeño.",
    href: "/tienda?category=Partes+de+arriba",
    imageUrl: "/images/products/thermal-training-hoodie.jpg",
    imageAlt: "Sudadera térmica técnica en estudio oscuro",
  },
  "Partes de abajo": {
    eyebrow: "Drop Destacado",
    title: "VELOCIDAD EN MOVIMIENTO",
    description: "Shorts, licras y monos diseñados para máximo rango de zancada.",
    href: "/tienda?category=Partes+de+abajo",
    imageUrl: "/images/campaigns/campaign-running.jpg",
    imageAlt: "Atleta en sesión nocturna con indumentaria inferior técnica",
  },
  Calzado: {
    eyebrow: "Drop Destacado",
    title: "PROPULSIÓN EN CARBONO",
    description: "Zapatillas de alto retorno de energía para asfalto y pista.",
    href: "/tienda?category=Calzado",
    imageUrl: "/images/products/carbon-running-sneakers.jpg",
    imageAlt: "Calzado deportivo de alto rendimiento",
  },
  Accesorios: {
    eyebrow: "Drop Destacado",
    title: "EQUIPAMIENTO PRO",
    description: "Bolsos impermeables, balones de competición y esenciales.",
    href: "/tienda?category=Accesorios",
    imageUrl: "/images/products/waterproof-gym-duffel.jpg",
    imageAlt: "Bolso deportivo impermeable de nylon balístico",
  },
  Marcas: {
    eyebrow: "Distribuidora Oficial",
    title: "CATÁLOGO MULTIMARCA",
    description: "Selección curada de las 6 firmas líderes del rendimiento global.",
    href: "/tienda",
    imageUrl: "/images/campaigns/hero-main.jpg",
    imageAlt: "Campaña multimarca de indumentaria deportiva",
  },
};

function buildCategoryHref(
  category: string,
  subcategory?: string,
  brand?: string
): string {
  const params = new URLSearchParams();
  params.set("category", category);
  if (subcategory) {
    params.set("subcategory", subcategory);
  }
  if (brand) {
    params.set("brand", brand);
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

  const headerWrapperRef = useRef<HTMLElement | null>(null);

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
        headerWrapperRef.current &&
        !headerWrapperRef.current.contains(event.target as Node)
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

  const handleHeaderPointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    if (pinnedDropdown) return;
    setOpenDropdown(null);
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
  const activeDropCard = openDropdown ? MEGA_MENU_DROPS[openDropdown] : null;
  const activeCategory: CategoryName | null =
    openDropdown && openDropdown !== "Marcas" ? openDropdown : null;

  return (
    <>
      {/* 1. Top Utility & Announcement Bar (Controlled by --tpd-topbar-*) */}
      <div
        className="border-b border-[var(--tpd-border)] text-[11px]"
        style={{
          backgroundColor: "var(--tpd-topbar-bg)",
          color: "var(--tpd-topbar-fg)",
        }}
      >
        <div className="mx-auto grid min-h-9 w-full max-w-[1440px] grid-cols-1 items-center gap-2 px-4 py-1.5 sm:px-6 md:grid-cols-12 md:py-0 lg:px-10">
          {/* Left spacer on desktop for true centered announcement */}
          <div className="hidden md:col-span-3 md:flex md:items-center">
            <span
              className="inline-flex items-center gap-2 font-bold uppercase tracking-[0.12em]"
              style={{ color: "var(--tpd-topbar-muted)" }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0"
                style={{ backgroundColor: "var(--brand-secondary)" }}
              />
              <span className="truncate">{config.shortName}</span>
            </span>
          </div>

          {/* Center: Guest-only uppercase promo OR subtle store tagline */}
          <div className="text-center md:col-span-6">
            {showGuestPromo ? (
              <p
                className="font-bold uppercase tracking-[0.08em]"
                style={{ color: "var(--tpd-topbar-muted)" }}
              >
                <span>
                  10% OFF CON{" "}
                  <strong style={{ color: "var(--tpd-topbar-fg)" }}>
                    BIENVENIDA10
                  </strong>{" "}
                  · ENVÍO GRATIS DESDE $100 USD
                </span>{" "}
                <Link
                  href="/registro"
                  className="ml-1.5 underline underline-offset-4 transition-opacity hover:opacity-80"
                  style={{ color: "var(--tpd-topbar-fg)" }}
                >
                  ÚNETE
                </Link>
              </p>
            ) : (
              <p
                className="font-semibold uppercase tracking-[0.1em]"
                style={{ color: "var(--tpd-topbar-muted)" }}
              >
                {config.storeName} · {config.tagline}
              </p>
            )}
          </div>

          {/* Right: Utility links */}
          <div className="hidden items-center justify-end gap-3 font-bold uppercase tracking-[0.08em] md:col-span-3 md:flex">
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
                      ? "text-[var(--tpd-topbar-fg)] underline underline-offset-4"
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
                    ? "text-[var(--tpd-topbar-fg)] underline underline-offset-4"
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

      {/* 2. Sticky Main Navigation Bar + Full-Width PUMA Mega-Menu */}
      <header
        ref={headerWrapperRef}
        onPointerLeave={handleHeaderPointerLeave}
        className="sticky top-0 z-40 border-b border-[var(--tpd-border)] text-[var(--tpd-text)] backdrop-blur-md"
        style={{ backgroundColor: "var(--tpd-header-bg)" }}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Left: Custom Logo or Geometric Athletic Emblem + Short Name */}
          <Link
            href="/"
            aria-label={`${config.storeName} - Inicio`}
            aria-current={pathname === "/" ? "page" : undefined}
            className="group inline-flex shrink-0 items-center gap-2.5 text-[var(--tpd-text)] focus-visible:rounded-[2px]"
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
            <span className="font-display text-xl font-extrabold uppercase tracking-[0.12em] text-[var(--tpd-text)] sm:text-[1.4rem]">
              {config.shortName}
            </span>
          </Link>

          {/* Center: Bold Uppercase PUMA-Style Navigation Triggers */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center lg:flex"
          >
            <ul className="flex items-center gap-5 xl:gap-7">
              {CATEGORIES.map((category) => {
                const isOpen = openDropdown === category;
                const panelId = "puma-mega-menu-panel";

                return (
                  <li
                    key={category}
                    onPointerEnter={(e) => handlePointerEnter(category, e)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleTriggerClick(category)}
                      className={`relative inline-flex h-16 items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-[var(--brand-accent)] after:transition-transform after:duration-200 ${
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
                  </li>
                );
              })}

              {/* Marcas trigger */}
              <li onPointerEnter={(e) => handlePointerEnter("Marcas", e)}>
                <button
                  type="button"
                  aria-expanded={openDropdown === "Marcas"}
                  aria-controls="puma-mega-menu-panel"
                  onClick={() => handleTriggerClick("Marcas")}
                  className={`relative inline-flex h-16 items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-[var(--brand-accent)] after:transition-transform after:duration-200 ${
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
              </li>
            </ul>
          </nav>

          {/* Right: Sharp Rectangular Search, Account, Bag & Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <search className="hidden md:block">
              <form
                onSubmit={handleSearchSubmit}
                className="group flex h-10 w-44 items-center rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] pl-1 pr-3 transition-colors hover:border-[var(--tpd-text)] focus-within:border-[var(--brand-accent)] xl:w-52"
              >
                <button
                  type="submit"
                  aria-label="Buscar en tienda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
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
                  placeholder="BUSCAR"
                  className="w-full bg-transparent text-xs font-semibold tracking-[0.06em] text-[var(--tpd-text)] placeholder:font-bold placeholder:tracking-[0.1em] placeholder:text-[var(--tpd-text-subtle)] focus:outline-none"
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
            >
              <User className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir bolsa de compras (${itemCount} ${
                itemCount === 1 ? "artículo" : "artículos"
              })`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
            >
              <ShoppingBag
                className="h-[1.2rem] w-[1.2rem]"
                aria-hidden="true"
              />
              {itemCount > 0 ? (
                <span
                  className="absolute right-0.5 top-0.5 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-[2px] px-1 text-[10px] font-extrabold leading-none tabular-nums"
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Full-Width PUMA Visual Mega-Menu Panel (Desktop) */}
        {openDropdown && activeDropCard ? (
          <div
            id="puma-mega-menu-panel"
            role="region"
            aria-label={`Menú ${openDropdown}`}
            className="absolute inset-x-0 top-full z-50 hidden border-b border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] shadow-2xl lg:block"
          >
            <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-6 py-8 lg:px-10">
              {activeCategory ? (
                <>
                  {/* Column 1: Subcategories */}
                  <div className="col-span-4 border-r border-[var(--tpd-border)] pr-6">
                    <p
                      className="text-[11px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: "var(--brand-secondary-text)" }}
                    >
                      {activeCategory}
                    </p>
                    <ul className="mt-4 space-y-1">
                      {CATEGORY_TREE[activeCategory].map((sub) => (
                        <li key={sub}>
                          <Link
                            href={buildCategoryHref(activeCategory, sub)}
                            onClick={closeAllMenus}
                            className="flex items-center justify-between rounded-[2px] px-2.5 py-2 text-sm font-semibold text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
                          >
                            <span>{sub}</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 opacity-40"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 border-t border-[var(--tpd-border)] pt-4">
                      <Link
                        href={buildCategoryHref(activeCategory)}
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)] underline underline-offset-4 transition-opacity hover:opacity-75"
                      >
                        <span>Ver todo en {activeCategory}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Column 2: Filter by Brand */}
                  <div className="col-span-4 border-r border-[var(--tpd-border)] pr-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                      Filtrar por marca
                    </p>
                    <ul className="mt-4 grid grid-cols-2 gap-2">
                      {brands.map((brand) => (
                        <li key={brand.slug}>
                          <Link
                            href={buildCategoryHref(
                              activeCategory,
                              undefined,
                              brand.slug
                            )}
                            onClick={closeAllMenus}
                            className="flex items-center justify-between rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.06em] text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                          >
                            <span className="truncate">{brand.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 border-t border-[var(--tpd-border)] pt-4">
                      <Link
                        href="/tienda"
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                      >
                        <span>Explorar todas las marcas</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                /* Marcas Multi-Column Grid */
                <div className="col-span-8 border-r border-[var(--tpd-border)] pr-8">
                  <div className="flex items-center justify-between">
                    <p
                      className="text-[11px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: "var(--brand-secondary-text)" }}
                    >
                      Distribuidora Oficial · Marcas
                    </p>
                    <Link
                      href="/tienda"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--tpd-text)] underline underline-offset-4 hover:opacity-75"
                    >
                      <span>Ver catálogo completo</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <ul className="mt-4 grid grid-cols-3 gap-3">
                    {brands.map((brand) => (
                      <li key={brand.slug}>
                        <Link
                          href={`/tienda?brand=${encodeURIComponent(brand.slug)}`}
                          onClick={closeAllMenus}
                          className="group flex flex-col justify-between rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4 transition-colors hover:border-[var(--brand-accent)] hover:bg-[var(--brand-accent)] hover:text-[var(--brand-accent-fg)]"
                        >
                          <span className="font-display text-2xl font-extrabold uppercase leading-none tracking-[0.04em]">
                            {brand.name}
                          </span>
                          <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] opacity-70 group-hover:opacity-100">
                            <span>Ver colección</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Column 3: Visual Featured Drop Anchor Card */}
              <div className="col-span-4">
                <div className="tpd-media-overlay group relative aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-[var(--tpd-border)] bg-[#0F1115]">
                  <img
                    src={activeDropCard.imageUrl}
                    alt={activeDropCard.imageAlt}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-300">
                      {activeDropCard.eyebrow}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold uppercase leading-[0.92] tracking-[0.02em] text-white">
                      {activeDropCard.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-neutral-200">
                      {activeDropCard.description}
                    </p>
                    <Link
                      href={activeDropCard.href}
                      onClick={closeAllMenus}
                      className="btn-nike mt-4 inline-flex items-center gap-2 px-4 py-2 text-[11px]"
                    >
                      <span>Ver colección</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Mobile navigation drawer */}
        {mobileOpen ? (
          <div
            id="mobile-nav-drawer"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-4 pb-8 pt-4 text-[var(--tpd-text)] lg:hidden"
          >
            <search className="mb-5 md:hidden">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-11 items-center rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] pl-1.5 pr-4 focus-within:border-[var(--brand-accent)]"
              >
                <button
                  type="submit"
                  aria-label="Buscar en tienda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] text-[var(--tpd-text-muted)]"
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
                  placeholder="BUSCAR"
                  className="w-full bg-transparent text-xs font-semibold tracking-[0.06em] text-[var(--tpd-text)] placeholder:font-bold placeholder:tracking-[0.1em] placeholder:text-[var(--tpd-text-subtle)] focus:outline-none"
                />
              </form>
            </search>

            <nav aria-label="Navegación móvil" className="space-y-6">
              {/* Categories & Subcategories */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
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
                          className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold uppercase tracking-[0.08em] text-[var(--tpd-text)]"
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
                                  className="block rounded-[2px] px-2 py-2 text-sm text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
                                >
                                  {sub}
                                </Link>
                              </li>
                            ))}
                            <li>
                              <Link
                                href={buildCategoryHref(category)}
                                onClick={closeAllMenus}
                                className="block rounded-[2px] px-2 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)]"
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
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--tpd-text-subtle)]">
                  Marcas
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {brands.map((brand) => (
                    <Link
                      key={brand.slug}
                      href={`/tienda?brand=${encodeURIComponent(brand.slug)}`}
                      onClick={closeAllMenus}
                      className="rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[var(--tpd-text)] transition-colors hover:border-[var(--brand-accent)]"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
                <Link
                  href="/tienda"
                  onClick={closeAllMenus}
                  className="mt-3 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--tpd-text-muted)] underline underline-offset-4 hover:text-[var(--tpd-text)]"
                >
                  Ver todo el catálogo
                </Link>
              </div>

              {isAdmin ? (
                <div className="border-t border-[var(--tpd-border)] pt-4">
                  <Link
                    href="/admin"
                    onClick={closeAllMenus}
                    className="block py-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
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
                    className="btn-nike inline-flex items-center justify-center px-6 py-2.5 text-xs"
                  >
                    Mi cuenta ({firstName ?? user.name})
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/registro"
                      onClick={closeAllMenus}
                      className="btn-nike inline-flex items-center justify-center px-6 py-2.5 text-xs"
                    >
                      Únete
                    </Link>
                    <Link
                      href="/login"
                      onClick={closeAllMenus}
                      className="btn-nike-outline inline-flex items-center justify-center px-6 py-2.5 text-xs"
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
    </>
  );
}
