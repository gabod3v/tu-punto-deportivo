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
  secondaryImageUrl?: string;
  featured?: boolean;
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
      className="relative flex min-h-[92svh] flex-col justify-center overflow-hidden bg-[var(--tpd-bg)] py-16 lg:py-20"
    >
      {/* PUMA-style bold uppercase section header */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{ color: "var(--brand-secondary-text)" }}
            >
              SELECCIÓN DESTACADA
            </p>
            <h2
              id="trending-gallery-heading"
              className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.04em] text-[var(--tpd-text)] sm:text-3xl"
            >
              Tendencias
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/tienda"
              className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--tpd-text)]"
            >
              Ver todo
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate(-1)}
                aria-label="Desplazar productos hacia la izquierda"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] text-[var(--tpd-text)] transition-colors hover:border-[var(--tpd-text)] hover:bg-[var(--tpd-text)] hover:text-[var(--tpd-bg)]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate(1)}
                aria-label="Desplazar productos hacia la derecha"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] text-[var(--tpd-text)] transition-colors hover:border-[var(--tpd-text)] hover:bg-[var(--tpd-text)] hover:text-[var(--tpd-bg)]"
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
              const hasSecondaryImage = Boolean(
                product.secondaryImageUrl &&
                  product.secondaryImageUrl !== product.imageUrl
              );

              const badgeLabel = isOutOfStock
                ? "AGOTADO"
                : isLowStock
                  ? "POCAS UNIDADES"
                  : product.featured !== false
                    ? "DESTACADO"
                    : null;

              return (
                <Link
                  key={product.id}
                  href={`/producto/${product.slug}`}
                  className="card-nike group flex w-[76vw] shrink-0 snap-start flex-col sm:w-[320px] lg:w-[360px]"
                >
                  {/* Sharp studio product frame with hover secondary-image crossfade */}
                  <div className="relative aspect-square overflow-hidden rounded-[2px] border border-[var(--tpd-border)] bg-[#111318]">
                    <img
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      loading="lazy"
                      className={`h-full w-full object-cover object-center ${
                        hasSecondaryImage
                          ? "motion-safe:transition-opacity motion-safe:duration-300 group-hover:opacity-0"
                          : ""
                      }`}
                    />
                    {hasSecondaryImage && product.secondaryImageUrl ? (
                      <img
                        src={product.secondaryImageUrl}
                        alt={`${product.name} — vista alternativa`}
                        loading="lazy"
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full object-cover object-center opacity-0 motion-safe:transition-opacity motion-safe:duration-300 group-hover:opacity-100"
                      />
                    ) : null}

                    {/* Top-left sharp athletic badge */}
                    {badgeLabel ? (
                      <span
                        className="absolute left-3 top-3 z-10 inline-flex items-center rounded-[2px] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em]"
                        style={
                          isLowStock
                            ? {
                                backgroundColor: "var(--brand-secondary)",
                                color: "var(--brand-secondary-fg)",
                              }
                            : isOutOfStock
                              ? {
                                  backgroundColor: "rgba(10, 10, 10, 0.85)",
                                  color: "#A3A3A3",
                                }
                              : {
                                  backgroundColor: "rgba(10, 10, 10, 0.85)",
                                  color: "#FFFFFF",
                                }
                        }
                      >
                        {badgeLabel}
                      </span>
                    ) : null}
                  </div>

                  {/* Crisp left-aligned PUMA typography */}
                  <div className="pt-3.5">
                    <p
                      className="truncate text-[11px] font-extrabold uppercase tracking-[0.14em]"
                      style={{ color: "var(--brand-secondary-text)" }}
                    >
                      {product.brandName}
                    </p>

                    <h3 className="mt-1 truncate text-[15px] font-semibold text-[var(--tpd-text)] underline-offset-4 group-hover:underline">
                      {product.name}
                    </h3>

                    <p className="mt-0.5 truncate text-xs uppercase tracking-[0.06em] text-[var(--tpd-text-muted)]">
                      {product.subcategory} · {product.colorway}
                    </p>

                    <p className="mt-2 text-[15px] font-bold tabular-nums text-[var(--tpd-text)]">
                      {formatUSD(product.priceCents)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sharp desktop GSAP scroll progress bar */}
        <div className="mt-8 hidden items-center justify-between gap-4 lg:flex motion-reduce:hidden">
          <div className="h-[2px] flex-1 overflow-hidden bg-[var(--tpd-border)]">
            <div
              ref={progressRef}
              className="h-full origin-left"
              style={{
                transform: "scaleX(0.12)",
                backgroundColor: "var(--brand-accent)",
              }}
            />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-subtle)]">
            {products.length} piezas
          </span>
        </div>
      </div>
    </section>
  );
}
