"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Tag, Truck } from "lucide-react";
import { getGsap } from "@/lib/gsap";
import { useAuth } from "@/context/AuthContext";

const FEATURED_TILES = [
  {
    eyebrow: "Categoría destacada",
    title: "Partes de arriba",
    description: "Chaquetas, sudaderas, suéteres y camisas de compresión.",
    ctaLabel: "Comprar",
    href: "/tienda?category=Partes+de+arriba",
    image: "/images/products/thermal-training-hoodie.jpg",
    alt: "Sudadera térmica técnica de entrenamiento sobre fondo oscuro de estudio",
    quickLinks: [
      {
        label: "Chaquetas",
        href: "/tienda?category=Partes+de+arriba&subcategory=Chaquetas",
      },
      {
        label: "Sudaderas",
        href: "/tienda?category=Partes+de+arriba&subcategory=Sudaderas",
      },
      {
        label: "Compresión",
        href: "/tienda?category=Partes+de+arriba&subcategory=Camisas+de+compresi%C3%B3n",
      },
    ],
    surfaceClass: "bg-[#0F1115]",
    imgClass: "object-cover object-center",
    overlayClass: "bg-gradient-to-t from-black/90 via-black/45 to-black/10",
  },
  {
    eyebrow: "Categoría destacada",
    title: "Partes de abajo",
    description: "Shorts, licras y monos para cada entrenamiento.",
    ctaLabel: "Comprar",
    href: "/tienda?category=Partes+de+abajo",
    image: "/images/campaigns/campaign-running.jpg",
    alt: "Atleta con indumentaria inferior técnica en sesión nocturna",
    quickLinks: [
      {
        label: "Shorts",
        href: "/tienda?category=Partes+de+abajo&subcategory=Shorts",
      },
      {
        label: "Monos",
        href: "/tienda?category=Partes+de+abajo&subcategory=Monos",
      },
      {
        label: "Licras",
        href: "/tienda?category=Partes+de+abajo&subcategory=Licras",
      },
    ],
    surfaceClass: "bg-[#0F1115]",
    imgClass: "object-cover object-center",
    overlayClass: "bg-gradient-to-t from-black/88 via-black/42 to-transparent",
  },
];

const DISCIPLINE_ITEMS = [
  {
    title: "Calzado",
    countKey: "Calzado",
    subtitle: "On Cloud · New Balance",
    href: "/tienda?category=Calzado",
    image: "/images/products/carbon-running-sneakers.jpg",
    alt: "Calzado deportivo técnico de alto rendimiento",
  },
  {
    title: "Bolsos",
    countKey: "Bolsos",
    subtitle: "Nike · Equipamiento",
    href: "/tienda?category=Accesorios&subcategory=Bolsos",
    image: "/images/products/waterproof-gym-duffel.jpg",
    alt: "Bolso deportivo impermeable Nike de nylon balístico",
  },
  {
    title: "Balones",
    countKey: "Balones",
    subtitle: "Adidas · Competición",
    href: "/tienda?category=Accesorios&subcategory=Balones",
    image: "/images/products/pro-match-ball.svg",
    alt: "Balón oficial de competición Adidas en estudio oscuro",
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
      className="bg-[var(--tpd-bg)] pb-8 pt-12 sm:pt-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.2em]"
          style={{ color: "var(--brand-secondary-text)" }}
        >
          ESENCIALES DE RENDIMIENTO
        </p>
        <h2
          id="featured-campaigns-heading"
          className="mb-5 mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.04em] text-[var(--tpd-text)] sm:text-3xl"
        >
          Indumentaria esencial
        </h2>
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 sm:px-6 md:grid-cols-2 lg:px-10">
        {FEATURED_TILES.map((tile) => (
          <article
            key={tile.title}
            className={`featured-tile card-nike tpd-media-overlay group relative aspect-[4/5] overflow-hidden rounded-[2px] border border-[var(--tpd-border)] md:aspect-[4/3] ${tile.surfaceClass}`}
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

            {/* Full-tile stretched link (non-nested with quick links) */}
            <Link
              href={tile.href}
              aria-label={`${tile.title} — ${tile.ctaLabel}`}
              className="absolute inset-0 z-10"
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-6 sm:p-8 lg:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-300">
                {tile.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-4xl font-extrabold uppercase leading-[0.88] tracking-[-0.02em] text-white sm:text-5xl">
                {tile.title}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-200">
                {tile.description}
              </p>

              <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-2">
                {tile.quickLinks.map((pill) => (
                  <Link
                    key={pill.label}
                    href={pill.href}
                    className="btn-media-outline px-3 py-1.5 text-[11px]"
                  >
                    {pill.label}
                  </Link>
                ))}
              </div>

              <div className="pointer-events-auto mt-5">
                <Link
                  href={tile.href}
                  className="btn-nike inline-flex min-h-[44px] items-center justify-center px-7 py-2.5 text-xs"
                >
                  {tile.ctaLabel}
                </Link>
              </div>
            </div>
          </article>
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
  const { user, loading } = useAuth();
  const showGuestBenefits = !loading && !user;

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

  return (
    <section
      ref={sectionRef}
      aria-labelledby="discipline-showcase-heading"
      className="bg-[var(--tpd-bg)] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{ color: "var(--brand-secondary-text)" }}
            >
              EQUIPAMIENTO TÉCNICO
            </p>
            <h2
              id="discipline-showcase-heading"
              className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.04em] text-[var(--tpd-text)] sm:text-3xl"
            >
              Calzado y equipamiento
            </h2>
          </div>
          <Link
            href="/tienda"
            className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--tpd-text)]"
          >
            Explorar catálogo
          </Link>
        </div>

        {/* 3-Up Sharp Campaign Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {DISCIPLINE_ITEMS.map((item) => {
            const count = categoryCounts[item.countKey];
            return (
              <Link
                key={item.title}
                href={item.href}
                className="discipline-reveal card-nike tpd-media-overlay group relative block aspect-[4/5] overflow-hidden rounded-[2px] border border-[var(--tpd-border)] bg-[#0F1115]"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/38 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-7">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-300">
                    {typeof count === "number" && count > 0
                      ? `${count} ${count === 1 ? "pieza" : "piezas"} · ${item.subtitle}`
                      : item.subtitle}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <h3 className="font-display text-3xl font-extrabold uppercase leading-none tracking-[-0.02em] text-white">
                      {item.title}
                    </h3>
                    <span className="btn-nike inline-flex shrink-0 items-center justify-center px-5 py-2 text-[11px]">
                      Comprar
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Guest-Only Welcome Benefits CTA Band (strictly hidden once authenticated) */}
        {showGuestBenefits ? (
          <div className="mt-16 border-t border-[var(--tpd-border)] pt-14">
            <div className="rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] p-6 text-[var(--tpd-text)] sm:p-10">
              <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-lg">
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: "var(--brand-secondary-text)" }}
                  >
                    Beneficios de bienvenida
                  </p>
                  <h3 className="mt-2.5 font-display text-3xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-[var(--tpd-text)] sm:text-4xl">
                    ÚNETE Y ACTIVA TUS BENEFICIOS DE MIEMBRO.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--tpd-text-muted)]">
                    Crea tu cuenta gratuita para acceder a cupones activos desde
                    tu panel y llevar el seguimiento completo de cada pedido.
                  </p>
                </div>

                <div className="flex flex-col gap-4 lg:w-[460px]">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4">
                      <div
                        className="flex items-center gap-2"
                        style={{ color: "var(--brand-secondary-text)" }}
                      >
                        <Tag className="h-4 w-4" aria-hidden="true" />
                        <span className="font-mono text-xs font-bold tracking-[0.08em]">
                          BIENVENIDA10
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                        10 % OFF directo en todo el catálogo multimarca.
                      </p>
                    </div>

                    <div className="rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4">
                      <div
                        className="flex items-center gap-2"
                        style={{ color: "var(--brand-secondary-text)" }}
                      >
                        <Truck className="h-4 w-4" aria-hidden="true" />
                        <span className="font-mono text-xs font-bold tracking-[0.08em]">
                          ENVIOGRATIS
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                        Envío estándar sin costo sobre $100 USD.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/registro"
                      className="btn-nike inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 px-6 py-2.5 text-xs"
                    >
                      <span>Crear cuenta</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/login"
                      className="btn-nike-outline inline-flex min-h-[46px] items-center justify-center px-5 py-2.5 text-xs"
                    >
                      Iniciar sesión
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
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
