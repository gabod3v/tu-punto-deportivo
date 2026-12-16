"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getGsap } from "@/lib/gsap";
import { formatUSD } from "@/lib/format";

export interface GalleryProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  subcategory: string;
  brandName: string;
  brandSlug: string;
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
  const scrollTriggerRef = useRef<{ start: number; end: number } | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !viewport || !track || products.length === 0) return;

      const { gsap, ScrollTrigger } = getGsap();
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
              onUpdate: (self) => {
                scrollTriggerRef.current = {
                  start: self.start,
                  end: self.end,
                };
              },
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

          const st = tl.scrollTrigger;
          if (st) {
            scrollTriggerRef.current = { start: st.start, end: st.end };
          }

          const handleRefresh = () => {
            if (st) {
              scrollTriggerRef.current = { start: st.start, end: st.end };
            }
          };
          ScrollTrigger.addEventListener("refresh", handleRefresh);

          return () => {
            ScrollTrigger.removeEventListener("refresh", handleRefresh);
            scrollTriggerRef.current = null;
          };
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [products.length] }
  );

  const handleNavigate = (direction: -1 | 1) => {
    const bounds = scrollTriggerRef.current;
    if (bounds && bounds.end > bounds.start) {
      const range = bounds.end - bounds.start;
      const step = Math.max(range / Math.max(products.length - 1, 2), 260);
      const currentY = Math.min(
        Math.max(window.scrollY, bounds.start),
        bounds.end
      );
      const targetY = Math.min(
        Math.max(currentY + direction * step, bounds.start),
        bounds.end
      );
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }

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
      aria-labelledby="trending-gallery-heading"
      className="relative flex min-h-[92svh] flex-col justify-center overflow-hidden bg-[#080808] py-16 lg:py-20"
    >
      {/* Clean Nike section header */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="trending-gallery-heading"
            className="text-xl font-medium tracking-tight text-white sm:text-2xl"
          >
            Lo último en tendencia
          </h2>

          <div className="flex items-center gap-3">
            <Link
              href="/tienda"
              className="text-sm font-medium text-neutral-300 transition-colors hover:text-white"
            >
              Ver todo
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavigate(-1)}
                aria-label="Desplazar productos hacia la izquierda"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#181818] text-white transition-colors hover:bg-white hover:text-[#080808]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate(1)}
                aria-label="Desplazar productos hacia la derecha"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#181818] text-white transition-colors hover:bg-white hover:text-[#080808]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal track viewport */}
      <div className="mx-auto mt-7 w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div
          ref={viewportRef}
          className="no-scrollbar snap-x snap-mandatory overflow-x-auto pb-4 lg:overflow-hidden lg:pb-2 motion-reduce:overflow-x-auto motion-reduce:pb-4"
        >
          <div
            ref={trackRef}
            className="flex w-max gap-4 will-change-transform lg:gap-5"
          >
            {products.map((product) => {
              const isOutOfStock = product.totalStock === 0;
              const isLowStock =
                product.totalStock > 0 && product.totalStock <= 8;

              return (
                <Link
                  key={product.id}
                  href={`/producto/${product.slug}`}
                  className="card-nike group flex w-[76vw] shrink-0 snap-start flex-col sm:w-[320px] lg:w-[360px]"
                >
                  {/* Clean #141414 square studio photo tile */}
                  <div className="relative aspect-square overflow-hidden bg-[#141414]">
                    <img
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>

                  {/* Calm left-aligned Nike product metadata */}
                  <div className="pt-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-300">
                        {product.brandName}
                      </p>
                      {isOutOfStock ? (
                        <span className="shrink-0 text-[11px] font-medium text-neutral-500">
                          Agotado
                        </span>
                      ) : isLowStock ? (
                        <span className="shrink-0 text-[11px] font-medium text-amber-400/90">
                          Pocas unidades
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-1 truncate text-[15px] font-medium text-white underline-offset-4 group-hover:underline">
                      {product.name}
                    </h3>

                    <p className="mt-0.5 truncate text-sm text-neutral-400">
                      {product.subcategory} · {product.colorway}
                    </p>

                    <p className="mt-1.5 text-[15px] font-medium tabular-nums text-white">
                      {formatUSD(product.priceCents)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Subtle desktop GSAP scroll progress hairline */}
        <div className="mt-8 hidden items-center justify-between gap-4 lg:flex motion-reduce:hidden">
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              ref={progressRef}
              className="h-full origin-left bg-white"
              style={{ transform: "scaleX(0.12)" }}
            />
          </div>
          <span className="text-xs text-neutral-500">
            {products.length} piezas
          </span>
        </div>
      </div>
    </section>
  );
}
