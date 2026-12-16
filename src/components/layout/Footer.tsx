import Link from "next/link";
import { Globe } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Categorías",
    links: [
      {
        href: "/tienda?category=Partes+de+arriba",
        label: "Partes de arriba",
      },
      {
        href: "/tienda?category=Partes+de+abajo",
        label: "Partes de abajo",
      },
      { href: "/tienda?category=Calzado", label: "Calzado" },
      { href: "/tienda?category=Accesorios", label: "Accesorios" },
    ],
  },
  {
    title: "Marcas",
    links: [
      { href: "/tienda?brand=nike", label: "Nike" },
      { href: "/tienda?brand=adidas", label: "Adidas" },
      { href: "/tienda?brand=puma", label: "Puma" },
      { href: "/tienda?brand=under-armour", label: "Under Armour" },
      { href: "/tienda?brand=new-balance", label: "New Balance" },
      { href: "/tienda?brand=on-cloud", label: "On Cloud" },
    ],
  },
  {
    title: "Cuenta",
    links: [
      { href: "/cuenta", label: "Mi cuenta" },
      { href: "/login", label: "Iniciar sesión" },
      { href: "/registro", label: "Crear cuenta" },
      { href: "/carrito", label: "Bolsa de compras" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#111111] text-neutral-400">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-16 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* 3 Navigation columns */}
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="lg:col-span-3">
              <h2 className="text-sm font-medium text-white">{column.title}</h2>
              <ul className="mt-5 space-y-3 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-neutral-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* 4th Column: Multi-Brand Positioning + Region */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-3">
            <div>
              <h2 className="text-sm font-medium text-white">
                Tu Punto Deportivo
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-neutral-400">
                Tienda multimarca de alto rendimiento con curaduría oficial de
                Nike, Adidas, Puma, Under Armour, New Balance y On Cloud.
                Indumentaria técnica, calzado y equipamiento con stock real por
                talla.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-medium text-neutral-300">
              <Globe className="h-4 w-4 text-neutral-400" aria-hidden="true" />
              <span>América Latina · USD</span>
            </div>
          </div>
        </div>

        {/* Clean Bottom Legal Bar */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>Distribuidora deportiva multimarca · Envíos en USD</p>
          <p className="shrink-0 text-neutral-500">
            © {new Date().getFullYear()} Tu Punto Deportivo. Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
