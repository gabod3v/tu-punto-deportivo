import Link from "next/link";
import { Tag, Truck, Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050609] text-white/75">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C6FF00] text-[#07080B]">
                <Zap className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
              </span>
              <span className="font-display text-2xl font-extrabold uppercase tracking-[0.08em]">
                TU PUNTO <span className="text-[#C6FF00]">DEPORTIVO</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-white/60">
              Equipamiento técnico deportivo diseñado para sesiones de alta intensidad,
              clima extremo y recuperación inteligente. Precisión textil en cada kilómetro.
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-white/40">
              Precios expresados en USD · Stock en tiempo real
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Explorar
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/tienda" className="transition-colors hover:text-[#C6FF00]">
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link
                  href="/tienda?category=Running"
                  className="transition-colors hover:text-[#C6FF00]"
                >
                  Running
                </Link>
              </li>
              <li>
                <Link
                  href="/tienda?category=Training"
                  className="transition-colors hover:text-[#C6FF00]"
                >
                  Training
                </Link>
              </li>
              <li>
                <Link
                  href="/tienda?category=Outdoor"
                  className="transition-colors hover:text-[#C6FF00]"
                >
                  Outdoor
                </Link>
              </li>
              <li>
                <Link
                  href="/tienda?category=Accesorios"
                  className="transition-colors hover:text-[#C6FF00]"
                >
                  Accesorios
                </Link>
              </li>
            </ul>
          </div>

          {/* Coupons */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Cupones activos
            </h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-white/10 bg-[#101218] p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C6FF00]">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono tracking-wider">BIENVENIDA10</span>
                </div>
                <p className="mt-1 text-xs text-white/60">
                  10% de descuento directo en el subtotal de tu compra.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101218] p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono tracking-wider">ENVIOGRATIS</span>
                </div>
                <p className="mt-1 text-xs text-white/60">
                  Envío estándar gratuito en pedidos superiores a $100 USD.
                </p>
              </div>
            </div>
          </div>

          {/* Demo credentials & Account links */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Acceso rápido demo
            </h3>
            <div className="mt-4 rounded-xl border border-white/10 bg-[#101218] p-3.5 text-xs">
              <p className="font-semibold text-white">Cuenta Cliente</p>
              <p className="mt-0.5 font-mono text-white/65">
                cliente@orbita.test · cliente1234
              </p>
              <p className="mt-3 font-semibold text-[#C6FF00]">
                Cuenta Administrador
              </p>
              <p className="mt-0.5 font-mono text-white/65">
                admin@orbita.test · admin1234
              </p>
              <div className="mt-3 flex flex-wrap gap-3 border-t border-white/10 pt-3">
                <Link
                  href="/login"
                  className="font-semibold text-white underline-offset-4 hover:text-[#C6FF00] hover:underline"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/cuenta"
                  className="font-semibold text-white/75 underline-offset-4 hover:text-[#C6FF00] hover:underline"
                >
                  Mi cuenta
                </Link>
                <Link
                  href="/carrito"
                  className="font-semibold text-white/75 underline-offset-4 hover:text-[#C6FF00] hover:underline"
                >
                  Carrito
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Tu Punto Deportivo. Todos los derechos reservados.
          </p>
          <p>Rendimiento técnico · Diseño oscuro de alto contraste</p>
        </div>
      </div>
    </footer>
  );
}
