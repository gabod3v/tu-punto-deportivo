"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const MAIN_NAV_LINKS = [
  { href: "/tienda?sort=newest", label: "Novedades" },
  { href: "/tienda?category=Running", label: "Running" },
  { href: "/tienda?category=Training", label: "Training" },
  { href: "/tienda?category=Outdoor", label: "Outdoor" },
  { href: "/tienda?category=Accesorios", label: "Accesorios" },
  { href: "/tienda", label: "Tienda" },
];

function BrandEmblem({ className }: { className?: string }) {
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

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/tienda?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/tienda");
    }
  };

  const firstName = user?.name ? user.name.trim().split(" ")[0] : null;

  return (
    <>
      {/* 1. Top Utility Bar (Nike Editorial Dark) */}
      <div className="hidden h-9 items-center border-b border-white/[0.06] bg-[#111111] text-[12px] text-neutral-300 md:flex">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 lg:px-10">
          <p className="font-medium tracking-[0.04em] text-neutral-400">
            Tu Punto Deportivo · Editorial Lab
          </p>

          <div className="flex items-center gap-3 font-medium">
            <Link
              href="/tienda"
              className="transition-colors hover:text-white"
            >
              Tienda
            </Link>

            {user?.role === "ADMIN" ? (
              <>
                <span aria-hidden="true" className="text-white/20">
                  |
                </span>
                <Link
                  href="/admin"
                  aria-current={pathname.startsWith("/admin") ? "page" : undefined}
                  className={`transition-colors hover:text-white ${
                    pathname.startsWith("/admin") ? "text-white" : ""
                  }`}
                >
                  Panel Admin
                </Link>
              </>
            ) : null}

            <span aria-hidden="true" className="text-white/20">
              |
            </span>

            {loading ? (
              <span className="text-neutral-500">Cuenta</span>
            ) : user ? (
              <Link
                href="/cuenta"
                aria-current={pathname === "/cuenta" ? "page" : undefined}
                className={`transition-colors hover:text-white ${
                  pathname === "/cuenta" ? "text-white" : ""
                }`}
              >
                {firstName ? `Mi cuenta (${firstName})` : "Mi cuenta"}
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/registro"
                  aria-current={pathname === "/registro" ? "page" : undefined}
                  className="transition-colors hover:text-white"
                >
                  Únete
                </Link>
                <span aria-hidden="true" className="text-white/20">
                  |
                </span>
                <Link
                  href="/login"
                  aria-current={pathname === "/login" ? "page" : undefined}
                  className="transition-colors hover:text-white"
                >
                  Iniciar sesión
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Sticky Main Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080808]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Left: Custom Geometric Athletic Emblem + TU PUNTO */}
          <Link
            href="/"
            aria-label="Tu Punto Deportivo - Inicio"
            aria-current={pathname === "/" ? "page" : undefined}
            className="group inline-flex shrink-0 items-center gap-2.5 text-white focus-visible:rounded-sm"
          >
            <BrandEmblem className="h-5 w-8 text-white transition-opacity duration-200 group-hover:opacity-75" />
            <span className="font-display text-xl font-extrabold uppercase tracking-[0.12em] text-white sm:text-[1.35rem]">
              TU PUNTO
            </span>
          </Link>

          {/* Center: Clean Nike-style horizontal navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 lg:flex xl:gap-7"
          >
            {MAIN_NAV_LINKS.map((link) => {
              const isExactShop =
                link.href === "/tienda" && pathname === "/tienda";
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isExactShop ? "page" : undefined}
                  className={`relative inline-flex h-16 items-center text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-white after:transition-transform after:duration-200 ${
                    isExactShop
                      ? "text-white after:scale-x-100"
                      : "text-neutral-200 hover:text-white after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Pill Search, Account, Bag, Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <search className="hidden md:block">
              <form
                onSubmit={handleSearchSubmit}
                className="group flex h-10 w-44 items-center rounded-full bg-[#181818] pl-1.5 pr-3.5 transition-colors hover:bg-[#222222] focus-within:bg-[#222222] focus-within:ring-1 focus-within:ring-white/30 xl:w-52"
              >
                <button
                  type="submit"
                  aria-label="Buscar en tienda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
                <label htmlFor="desktop-navbar-search" className="sr-only">
                  Buscar productos
                </label>
                <input
                  id="desktop-navbar-search"
                  type="search"
                  name="q"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar"
                  className="w-full bg-transparent text-sm text-white placeholder:text-neutral-400 focus:outline-none"
                />
              </form>
            </search>

            <Link
              href={user ? "/cuenta" : "/login"}
              aria-label={
                user
                  ? `Mi cuenta (${user.name})`
                  : "Iniciar sesión en Tu Punto Deportivo"
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <User className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir bolsa de compras (${itemCount} ${
                itemCount === 1 ? "artículo" : "artículos"
              })`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ShoppingBag className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
              {itemCount > 0 ? (
                <span className="absolute right-0.5 top-0.5 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold leading-none tabular-nums text-[#080808]">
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-200 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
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
            className="border-t border-white/[0.08] bg-[#080808] px-4 pb-6 pt-4 lg:hidden"
          >
            <search className="mb-4 md:hidden">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-11 items-center rounded-full bg-[#181818] pl-2 pr-4 focus-within:ring-1 focus-within:ring-white/30"
              >
                <button
                  type="submit"
                  aria-label="Buscar en tienda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-300"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
                <label htmlFor="mobile-navbar-search" className="sr-only">
                  Buscar productos
                </label>
                <input
                  id="mobile-navbar-search"
                  type="search"
                  name="q"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar indumentaria..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-neutral-400 focus:outline-none"
                />
              </form>
            </search>

            <nav aria-label="Navegación móvil" className="flex flex-col">
              {MAIN_NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/[0.06] py-3.5 text-lg font-medium text-white transition-colors hover:text-neutral-300"
                >
                  {link.label}
                </Link>
              ))}

              {user?.role === "ADMIN" ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/[0.06] py-3.5 text-base font-medium text-neutral-300 transition-colors hover:text-white"
                >
                  Panel Admin
                </Link>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {user ? (
                  <Link
                    href="/cuenta"
                    onClick={() => setMobileOpen(false)}
                    className="btn-nike inline-flex items-center justify-center px-6 py-2.5 text-sm"
                  >
                    Mi cuenta ({firstName ?? user.name})
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/registro"
                      onClick={() => setMobileOpen(false)}
                      className="btn-nike inline-flex items-center justify-center px-6 py-2.5 text-sm"
                    >
                      Únete
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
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

      {/* 3. Subtle Editorial Promo Strip */}
      <div className="border-b border-white/[0.06] bg-[#111111] px-4 py-2.5 text-center text-xs text-neutral-300">
        <span>
          10 % de descuento con{" "}
          <strong className="font-semibold text-white">BIENVENIDA10</strong> ·
          Envío gratis sobre $100 USD con{" "}
          <strong className="font-semibold text-white">ENVIOGRATIS</strong>
        </span>{" "}
        <Link
          href="/tienda"
          className="ml-1.5 font-medium text-white underline underline-offset-4 transition-colors hover:text-neutral-300"
        >
          Comprar ahora
        </Link>
      </div>
    </>
  );
}
