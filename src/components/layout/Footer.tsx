import Link from "next/link";
import { Globe } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Recursos",
    links: [
      { href: "/tienda", label: "Catálogo completo" },
      { href: "/tienda?sort=newest", label: "Novedades" },
      {
        href: "/producto/chaqueta-aeropulse-pro-shell",
        label: "AeroPulse Pro Shell",
      },
      { href: "/carrito", label: "Bolsa de compras" },
    ],
  },
  {
    title: "Tienda",
    links: [
      { href: "/tienda?category=Running", label: "Running" },
      { href: "/tienda?category=Training", label: "Training" },
      { href: "/tienda?category=Outdoor", label: "Outdoor" },
      { href: "/tienda?category=Accesorios", label: "Accesorios" },
    ],
  },
  {
    title: "Cuenta y Soporte",
    links: [
      { href: "/cuenta", label: "Mi cuenta" },
      { href: "/login", label: "Iniciar sesión" },
      { href: "/registro", label: "Únete a Tu Punto" },
      { href: "/checkout", label: "Finalizar compra" },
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

          {/* 4th Column: Beneficios + Region */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-3">
            <div>
              <h2 className="text-sm font-medium text-white">Beneficios</h2>
              <ul className="mt-5 space-y-3.5 text-sm">
                <li>
                  <p className="font-mono text-xs font-medium tracking-wider text-white">
                    BIENVENIDA10
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-400">
                    10 % de descuento directo sobre el subtotal de tu pedido.
                  </p>
                </li>
                <li>
                  <p className="font-mono text-xs font-medium tracking-wider text-white">
                    ENVIOGRATIS
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-400">
                    Envío estándar sin costo en pedidos superiores a $100 USD.
                  </p>
                </li>
              </ul>
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-medium text-neutral-300">
              <Globe className="h-4 w-4 text-neutral-400" aria-hidden="true" />
              <span>América Latina · USD</span>
            </div>
          </div>
        </div>

        {/* Compact Demo Credentials Note */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-neutral-500 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-medium text-neutral-400">Acceso demo:</span>
            <span className="font-mono">
              Cliente: cliente@orbita.test · cliente1234
            </span>
            <span aria-hidden="true" className="hidden text-white/15 sm:inline">
              |
            </span>
            <span className="font-mono">
              Admin: admin@orbita.test · admin1234
            </span>
          </div>

          <p className="shrink-0 text-neutral-500">
            © {new Date().getFullYear()} Tu Punto Deportivo. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
