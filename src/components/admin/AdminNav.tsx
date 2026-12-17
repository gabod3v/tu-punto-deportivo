"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  LayoutDashboard,
  Package,
  Palette,
  ShoppingBag,
} from "lucide-react";

const ADMIN_TABS = [
  {
    href: "/admin",
    label: "Resumen",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/productos",
    label: "Productos y stock",
    icon: Package,
    exact: false,
  },
  {
    href: "/admin/pedidos",
    label: "Pedidos",
    icon: ShoppingBag,
    exact: false,
  },
  {
    href: "/admin/apariencia",
    label: "Apariencia y marca",
    icon: Palette,
    exact: false,
  },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación del panel de administración"
      className="flex flex-wrap items-center justify-between gap-3 pt-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]"
                  : "border-[var(--tpd-border)] bg-[var(--tpd-input)] text-[var(--tpd-text-muted)] hover:border-[var(--tpd-border-strong)] hover:text-[var(--tpd-text)]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      <Link
        href="/tienda"
        className="btn-nike-outline inline-flex min-h-[42px] items-center gap-1.5 px-4 py-2 text-sm"
      >
        <span>Volver a la tienda</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
