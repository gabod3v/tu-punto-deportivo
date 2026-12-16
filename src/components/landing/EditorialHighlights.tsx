"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { Check, Copy } from "lucide-react";
import { getGsap } from "@/lib/gsap";

const FEATURED_TILES = [
  {
    eyebrow: "Running Nocturno",
    headline: "Velocidad sin concesiones.",
    href: "/tienda?category=Running",
    image: "/images/campaigns/campaign-running.jpg",
    alt: "Velocista en entrenamiento nocturno de running",
    surfaceClass: "bg-[#111111]",
    imgClass: "object-cover object-center",
    overlayClass:
      "bg-gradient-to-t from-[#080808]/90 via-[#080808]/35 to-transparent",
  },
  {
    eyebrow: "Training Studio",
    headline: "Silueta arquitectónica para cada sesión.",
    href: "/tienda?category=Training",
    image: "/images/products/thermal-training-hoodie.jpg",
    alt: "Sudadera térmica técnica de entrenamiento sobre fondo oscuro de estudio",
    surfaceClass: "bg-[#111111]",
    imgClass: "object-cover object-center",
    overlayClass:
      "bg-gradient-to-t from-[#080808]/95 via-[#080808]/40 to-[#080808]/15",
  },
];

const DISCIPLINE_ITEMS = [
  {
    title: "Outdoor",
    categoryKey: "Outdoor",
    subtitle: "Protección climática ultraligera",
    href: "/tienda?category=Outdoor",
    image: "/images/products/trail-windbreaker.jpg",
    alt: "Cortavientos técnico para outdoor",
  },
  {
    title: "Calzado Carbon",
    categoryKey: "Running",
    subtitle: "Propulsión y retorno de energía",
    href: "/tienda?category=Running",
    image: "/images/products/carbon-running-sneakers.jpg",
    alt: "Calzado de running con placa de carbono",
  },
  {
    title: "Accesorios",
    categoryKey: "Accesorios",
    subtitle: "Equipamiento técnico modular",
    href: "/tienda?category=Accesorios",
    image: "/images/products/waterproof-gym-duffel.jpg",
    alt: "Bolso deportivo impermeable de nylon balístico",
  },
];

const EXCLUSIVE_CODES = [
  {
    code: "BIENVENIDA10",
    label: "10 % de descuento en todo el catálogo",
    detail: "Aplica directamente sobre el subtotal sin monto mínimo.",
  },
  {
    code: "ENVIOGRATIS",
    label: "Envío estándar gratuito",
    detail: "Disponible en pedidos a partir de $100 USD.",
  },
];

export function FeaturedCampaignGrid() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".featured-tile", {
          y: 24,
          opacity: 0,
          duration: 0.72,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 84%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-campaigns-heading"
      className="bg-[#080808] pb-8 pt-12 sm:pt-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h2
          id="featured-campaigns-heading"
          className="mb-5 text-xl font-medium tracking-tight text-white sm:text-2xl"
        >
          Destacados
        </h2>
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-3 px-4 sm:px-6 md:grid-cols-2 lg:px-10">
        {FEATURED_TILES.map((tile) => (
          <Link
            key={tile.eyebrow}
            href={tile.href}
            className={`featured-tile card-nike group relative block aspect-[4/5] overflow-hidden md:aspect-[4/3] ${tile.surfaceClass}`}
          >
            <img
              src={tile.image}
              alt={tile.alt}
              loading="lazy"
              className={`h-full w-full ${tile.imgClass}`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${tile.overlayClass}`}
            />

            <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8 lg:p-10">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-300">
                {tile.eyebrow}
              </p>
              <h3 className="mt-2 max-w-md font-display text-3xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] text-white sm:text-4xl lg:text-[2.75rem]">
                {tile.headline}
              </h3>
              <span className="btn-nike mt-5 inline-flex items-center justify-center px-6 py-2.5 text-sm">
                Comprar
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

interface DisciplineShowcaseProps {
  categoryCounts?: Record<string, number>;
}

export function DisciplineShowcase({
  categoryCounts = {},
}: DisciplineShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useGSAP(
    () => {
      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".discipline-reveal", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 84%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleCopyCode = async (code: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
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
      aria-labelledby="discipline-showcase-heading"
      className="bg-[#080808] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="discipline-showcase-heading"
            className="text-xl font-medium tracking-tight text-white sm:text-2xl"
          >
            Compra por disciplina
          </h2>
          <Link
            href="/tienda"
            className="text-sm font-medium text-neutral-400 transition-colors hover:text-white"
          >
            Explorar catálogo
          </Link>
        </div>

        {/* 3-Up Editorial Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {DISCIPLINE_ITEMS.map((item) => {
            const count = categoryCounts[item.categoryKey];
            return (
              <Link
                key={item.title}
                href={item.href}
                className="discipline-reveal card-nike group relative block aspect-[4/5] overflow-hidden bg-[#141414]"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/25 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-7">
                  <p className="text-xs text-neutral-300">
                    {typeof count === "number"
                      ? `${count} ${count === 1 ? "pieza" : "piezas"} · ${item.subtitle}`
                      : item.subtitle}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <h3 className="font-display text-3xl font-extrabold uppercase leading-none tracking-[-0.02em] text-white">
                      {item.title}
                    </h3>
                    <span className="btn-nike inline-flex shrink-0 items-center justify-center px-5 py-2 text-xs">
                      Ver
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Calm Dark Beneficios Exclusivos Band */}
        <div className="discipline-reveal mt-16 border-t border-white/[0.08] pt-14">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-md">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
                  Beneficios exclusivos
                </p>
                <h3 className="mt-2.5 font-display text-3xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] text-white sm:text-4xl">
                  CÓDIGOS DIRECTOS PARA TU PEDIDO.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
                  Copia un código y aplícalo directamente en tu bolsa o al finalizar la compra.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:w-[540px]">
                {EXCLUSIVE_CODES.map((promo) => {
                  const isCopied = copiedCode === promo.code;
                  return (
                    <div
                      key={promo.code}
                      className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#141414] p-5"
                    >
                      <div>
                        <p className="font-mono text-sm font-semibold tracking-[0.08em] text-white">
                          {promo.code}
                        </p>
                        <p className="mt-2 text-sm font-medium text-neutral-200">
                          {promo.label}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                          {promo.detail}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopyCode(promo.code)}
                        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium transition-all active:scale-[0.98] ${
                          isCopied
                            ? "bg-white text-[#080808]"
                            : "border border-white/25 bg-transparent text-white hover:border-white hover:bg-white/10"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Código copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copiar {promo.code}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <span className="sr-only" aria-live="polite">
              {copiedCode ? `Código ${copiedCode} copiado al portapapeles.` : ""}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function EditorialHighlights({
  categoryCounts = {},
}: DisciplineShowcaseProps) {
  return (
    <>
      <FeaturedCampaignGrid />
      <DisciplineShowcase categoryCounts={categoryCounts} />
    </>
  );
}
