"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check, Copy, Tag, Truck } from "lucide-react";
import { getGsap } from "@/lib/gsap";

interface EditorialHighlightsProps {
  categoryCounts?: Record<string, number>;
}

const CATEGORY_CARDS = [
  {
    name: "Running",
    href: "/tienda?category=Running",
    tagline: "Placa de carbono y tejidos featherweight para ritmo de competición.",
    image: "/images/products/carbon-running-sneakers.jpg",
    accent: "#C6FF00",
    spanClass: "md:col-span-7",
  },
  {
    name: "Training",
    href: "/tienda?category=Training",
    tagline: "Compresión graduada y fleece técnico para fuerza y sesiones HIIT.",
    image: "/images/products/compression-tshirt.jpg",
    accent: "#F43F5E",
    spanClass: "md:col-span-5",
  },
  {
    name: "Outdoor",
    href: "/tienda?category=Outdoor",
    tagline: "Membranas impermeables y cortavientos empacables para clima extremo.",
    image: "/images/products/trail-windbreaker.jpg",
    accent: "#38BDF8",
    spanClass: "md:col-span-5",
  },
  {
    name: "Accesorios",
    href: "/tienda?category=Accesorios",
    tagline: "Bolsos balísticos impermeables con compartimentos ventilados.",
    image: "/images/products/waterproof-gym-duffel.jpg",
    accent: "#C6FF00",
    spanClass: "md:col-span-7",
  },
];

const PROMO_COUPONS = [
  {
    code: "BIENVENIDA10",
    title: "10% OFF en tu compra",
    detail: "Aplica sobre el subtotal sin monto mínimo en todo el catálogo.",
    icon: Tag,
  },
  {
    code: "ENVIOGRATIS",
    title: "Envío gratis en pedidos > $100 USD",
    detail: "Ahorra los $12.00 USD de envío estándar en tus pedidos destacados.",
    icon: Truck,
  },
];

export function EditorialHighlights({
  categoryCounts = {},
}: EditorialHighlightsProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useGSAP(
    () => {
      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".bento-reveal", {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleCopyCoupon = async (code: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const input = document.createElement("textarea");
        input.value = code;
        input.setAttribute("readonly", "");
        input.style.position = "absolute";
        input.style.left = "-9999px";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2400);
    } catch {
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2400);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Categorías editoriales y cupones activos"
      className="relative bg-[#07080B] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C6FF00]">
              04 / Disciplinas Técnicas
            </p>
            <h2 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-6xl">
              DISCIPLINA SIN LÍMITES
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/60">
            Filtra por especialidad y encuentra prendas construidas para responder
            cuando la exigencia sube al máximo.
          </p>
        </div>

        {/* Bento category grid */}
        <div className="mt-10 grid gap-5 md:grid-cols-12">
          {CATEGORY_CARDS.map((cat) => {
            const count = categoryCounts[cat.name];
            return (
              <Link
                key={cat.name}
                href={cat.href}
                className={`bento-reveal card-lift group relative flex min-h-[290px] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-[#141720] p-6 sm:min-h-[340px] ${cat.spanClass}`}
              >
                <img
                  src={cat.image}
                  alt={`Categoría ${cat.name} en Tu Punto Deportivo`}
                  className="absolute inset-0 h-full w-full object-cover opacity-70 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080B] via-[#07080B]/55 to-transparent"
                />

                {/* Top pill */}
                <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#07080B]/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.accent }}
                      aria-hidden="true"
                    />
                    {typeof count === "number"
                      ? `${count} ${count === 1 ? "producto" : "productos"}`
                      : "Serie Pro"}
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#07080B]/75 text-white transition-colors group-hover:border-[#C6FF00] group-hover:bg-[#C6FF00] group-hover:text-[#07080B]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                {/* Editorial caption */}
                <div className="relative z-10">
                  <h3 className="font-display text-4xl font-extrabold uppercase tracking-wide text-white transition-colors group-hover:text-[#C6FF00] sm:text-5xl">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 max-w-md text-sm text-white/75">
                    {cat.tagline}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Prominent Dark-Volt Promo Strip with click-to-copy */}
        <div className="bento-reveal mt-12 overflow-hidden rounded-3xl border border-[#C6FF00]/30 bg-gradient-to-br from-[#13170F] via-[#101218] to-[#0D1017] p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <span className="inline-flex items-center rounded-full bg-[#C6FF00] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#07080B]">
                Beneficios directos en checkout
              </span>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
                ACTIVA TU VENTAJA EN SEGUNDOS
              </h3>
              <p className="mt-2 text-sm text-white/70">
                Haz clic en cualquier cupón para copiar el código y aplicarlo directamente en tu carrito o al finalizar tu pedido.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:w-[540px]">
              {PROMO_COUPONS.map((coupon) => {
                const Icon = coupon.icon;
                const isCopied = copiedCode === coupon.code;
                return (
                  <div
                    key={coupon.code}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#07080B]/85 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold tracking-wider text-[#C6FF00]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          {coupon.code}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {coupon.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/55">
                        {coupon.detail}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyCoupon(coupon.code)}
                      className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                        isCopied
                          ? "bg-[#C6FF00] text-[#07080B]"
                          : "border border-[#C6FF00]/40 bg-[#C6FF00]/10 text-[#C6FF00] hover:bg-[#C6FF00] hover:text-[#07080B]"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ¡Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copiar código
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
