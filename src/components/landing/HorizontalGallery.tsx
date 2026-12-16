"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
} from "lucide-react";
import { getGsap } from "@/lib/gsap";
import { formatUSD } from "@/lib/format";

export interface GalleryProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  priceCents: number;
  colorway: string;
  accentHex: string;
  imageUrl: string;
  imageAlt: string;
  totalStock: number;
}

interface HorizontalGalleryProps {
  products: GalleryProduct[];
}

export function HorizontalGallery({ products }: HorizontalGalleryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !viewport || !track || products.length === 0) return;

      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const getScrollDistance = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth);

          if (getScrollDistance() <= 24) return;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.max(getScrollDistance(), 480)}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
          });

          if (progressRef.current) {
            tl.fromTo(
              progressRef.current,
              { scaleX: 0.12 },
              { scaleX: 1, ease: "none" },
              0
            );
          }
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [products.length] }
  );

  const scrollTrackBy = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollBy({
      left: direction * Math.max(300, viewport.clientWidth * 0.72),
      behavior: "smooth",
    });
  };

  if (products.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Galería destacada de equipamiento deportivo"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-b border-white/10 bg-[#07080B] py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C6FF00]">
              03 / Colección Destacada
            </p>
            <h2 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-6xl">
              EQUIPAMIENTO DE PRECISIÓN
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Native scroll arrows for mobile and reduced-motion */}
            <div className="flex items-center gap-2 lg:hidden motion-reduce:flex">
              <button
                type="button"
                onClick={() => scrollTrackBy(-1)}
                aria-label="Desplazar galería hacia la izquierda"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#141720] text-white transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrackBy(1)}
                aria-label="Desplazar galería hacia la derecha"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#141720] text-white transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <Link
              href="/tienda"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
            >
              Ver todo el catálogo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Horizontal track viewport */}
      <div className="mx-auto mt-10 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={viewportRef}
          className="no-scrollbar overflow-x-auto pb-4 snap-x snap-mandatory lg:overflow-hidden lg:pb-2 motion-reduce:overflow-x-auto motion-reduce:pb-4"
        >
          <div
            ref={trackRef}
            className="flex w-max gap-5 will-change-transform lg:gap-6"
          >
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/producto/${product.slug}`}
                className="card-lift group flex w-[80vw] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141720] sm:w-[320px] lg:w-[340px]"
              >
                {/* Photo container */}
                <div className="relative aspect-[4/5] overflow-hidden bg-[#0A0C12]">
                  <img
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141720] via-transparent to-transparent opacity-80"
                  />

                  {/* Category badge */}
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-[#07080B]/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                    {product.category}
                  </span>

                  {/* Stock indicator */}
                  <span
                    className={`absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
                      product.totalStock > 0
                        ? "border-[#C6FF00]/30 bg-[#07080B]/75 text-[#C6FF00]"
                        : "border-rose-500/35 bg-[#07080B]/80 text-rose-300"
                    }`}
                  >
                    <PackageCheck className="h-3 w-3" aria-hidden="true" />
                    {product.totalStock > 0
                      ? `${product.totalStock} disp.`
                      : "Agotado"}
                  </span>
                </div>

                {/* Card content */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-white/55">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: product.accentHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{product.colorway}</span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-wide text-white transition-colors group-hover:text-[#C6FF00]">
                      {product.name}
                    </h3>

                    {product.subtitle ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/60">
                        {product.subtitle}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="font-display text-2xl font-extrabold tabular-nums text-white">
                      {formatUSD(product.priceCents)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                      Ver detalle
                      <ArrowRight
                        className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop GSAP scroll progress bar */}
        <div className="mt-6 hidden items-center justify-between gap-4 lg:flex motion-reduce:hidden">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              ref={progressRef}
              className="h-full origin-left rounded-full bg-[#C6FF00]"
              style={{ transform: "scaleX(0.12)" }}
            />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-white/45">
            Scroll para recorrer · {products.length} prendas
          </span>
        </div>

        {/* Mobile / reduced-motion hint */}
        <p className="mt-3 text-xs text-white/45 lg:hidden motion-reduce:block">
          Desliza horizontalmente o utiliza las flechas para explorar las prendas destacadas.
        </p>
      </div>
    </section>
  );
}
