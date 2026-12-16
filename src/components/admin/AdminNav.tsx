"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  LayoutDashboard,
  Package,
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
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación del panel de administración"
      className="flex flex-wrap items-center justify-between gap-3 pt-4"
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
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? "border-[#C6FF00] bg-[#C6FF00] text-[#07080B]"
                  : "border-white/10 bg-[#141720] text-white/80 hover:border-white/25 hover:bg-white/10 hover:text-white"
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
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-[#C6FF00]/40 hover:bg-white/[0.07] hover:text-[#C6FF00]"
      >
        <span>Volver a la tienda</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
