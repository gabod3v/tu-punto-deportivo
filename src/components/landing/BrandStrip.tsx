"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { getGsap } from "@/lib/gsap";
import type { MappedBrand } from "@/modules/db/mappers";

interface BrandStripProps {
  brands: MappedBrand[];
}

export function BrandStrip({ brands }: BrandStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (brands.length === 0) return;
      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".brand-strip-tile", {
          y: 20,
          opacity: 0,
          duration: 0.62,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 86%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [brands.length] }
  );

  if (brands.length === 0) return null;

  return (
    <section
      id="marcas"
      ref={sectionRef}
      aria-labelledby="brands-strip-heading"
      className="border-b border-[var(--tpd-border)] bg-[var(--tpd-bg)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--brand-secondary-text)" }}
            >
              DISTRIBUIDORA MULTIMARCA
            </p>
            <h2
              id="brands-strip-heading"
              className="mt-1.5 text-xl font-medium tracking-tight text-[var(--tpd-text)] sm:text-2xl"
            >
              Compra por marca
            </h2>
          </div>

          <Link
            href="/tienda"
            className="text-sm font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
          >
            Ver todo el catálogo
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => {
            const count = brand.productCount ?? 0;
            return (
              <Link
                key={brand.id}
                href={`/tienda?brand=${encodeURIComponent(brand.slug)}`}
                className="brand-strip-tile group flex min-h-[144px] flex-col justify-between rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5 transition-colors duration-200 hover:border-[var(--brand-accent)] hover:bg-[var(--tpd-tile)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-2xl font-extrabold uppercase leading-[0.95] tracking-[0.04em] text-[var(--tpd-text)] sm:text-[1.6rem]">
                      {brand.name}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--tpd-text-subtle)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--tpd-text)]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                    {brand.tagline}
                  </p>
                </div>

                <p
                  className="mt-4 flex items-center gap-1.5 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: "var(--brand-secondary-text)" }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--brand-secondary)" }}
                  />
                  <span>
                    {count} {count === 1 ? "producto" : "productos"}
                  </span>
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
