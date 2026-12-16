"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/tienda", label: "Tienda" },
  { href: "/tienda?category=Running", label: "Running" },
  { href: "/tienda?category=Training", label: "Training" },
  { href: "/tienda?category=Outdoor", label: "Outdoor" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu whenever route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Allow Escape key to close mobile menu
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

  const firstName = user?.name ? user.name.trim().split(" ")[0] : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080B]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-white focus-visible:rounded-md"
          aria-label="Tu Punto Deportivo - Inicio"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C6FF00] text-[#07080B] transition-transform duration-200 group-hover:scale-105">
            <Zap className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-extrabold uppercase tracking-[0.08em] sm:text-2xl">
            TU PUNTO{" "}
            <span className="text-[#C6FF00]">DEPORTIVO</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isExactHome = link.href === "/" && pathname === "/";
            const isExactShop =
              link.href === "/tienda" && pathname === "/tienda";
            const active = isExactHome || isExactShop;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/10 text-[#C6FF00]"
                    : "text-white/75 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              className={`ml-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
                pathname.startsWith("/admin")
                  ? "border-[#C6FF00]/60 bg-[#C6FF00]/15 text-[#C6FF00]"
                  : "border-[#C6FF00]/30 bg-[#C6FF00]/10 text-[#C6FF00] hover:border-[#C6FF00]/60 hover:bg-[#C6FF00]/20"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </Link>
          ) : null}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href={user ? "/cuenta" : "/login"}
            className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-white/85 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <User className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
            <span>
              {loading ? "Cuenta" : firstName ? firstName : "Ingresar"}
            </span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir carrito de compras (${itemCount} artículos)`}
            className="relative inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#141720] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-[#C6FF00]/50 hover:bg-[#191d29]"
          >
            <ShoppingBag className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-[#C6FF00] px-1.5 py-0.5 text-[11px] font-bold leading-none text-[#07080B]">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú de navegación"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/85 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-white/10 bg-[#07080B]/95 px-4 pb-6 pt-4 backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-[#C6FF00]"
              >
                {link.label}
              </Link>
            ))}

            {user?.role === "ADMIN" ? (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center gap-2 rounded-lg border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-2.5 text-sm font-semibold text-[#C6FF00]"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Panel Admin
              </Link>
            ) : null}

            <div className="mt-3 border-t border-white/10 pt-3">
              <Link
                href={user ? "/cuenta" : "/login"}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <User className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
                <span>
                  {user
                    ? `Mi cuenta (${user.name})`
                    : "Iniciar sesión / Registrarse"}
                </span>
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
