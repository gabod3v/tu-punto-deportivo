"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { getGsap } from "@/lib/gsap";
import {
  DEFAULT_STORE_CONFIG,
  type MappedStoreConfig,
} from "@/modules/settings/types";

const FALLBACK_HERO_IMAGE = "/images/campaigns/hero-main.jpg";

export function HeroShowcase({
  config,
}: {
  config?: Pick<
    MappedStoreConfig,
    | "storeName"
    | "heroEyebrow"
    | "heroTitle"
    | "heroSubtitle"
    | "heroImageUrl"
  >;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const storeName = config?.storeName || DEFAULT_STORE_CONFIG.storeName;
  const heroEyebrow = config?.heroEyebrow || DEFAULT_STORE_CONFIG.heroEyebrow;
  const heroTitle = config?.heroTitle || DEFAULT_STORE_CONFIG.heroTitle;
  const heroSubtitle =
    config?.heroSubtitle || DEFAULT_STORE_CONFIG.heroSubtitle;
  const heroImageUrl =
    config?.heroImageUrl?.trim() || FALLBACK_HERO_IMAGE;

  useGSAP(
    () => {
      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.fromTo(
          ".hero-bg-img",
          { scale: 1.07, opacity: 0.85 },
          {
            scale: 1,
            opacity: 1,
            duration: 1.35,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0
        ).from(
          ".hero-stagger",
          {
            y: 26,
            opacity: 0,
            duration: 0.78,
            stagger: 0.1,
            clearProps: "transform,opacity",
          },
          0.18
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label={`Campaña principal ${storeName}`}
      className="tpd-media-overlay relative flex min-h-[88svh] w-full items-end overflow-hidden bg-[#0A0A0A]"
    >
      {/* Full-bleed campaign photography */}
      <img
        src={heroImageUrl}
        alt={`Portada principal de ${storeName}`}
        fetchPriority="high"
        className="hero-bg-img absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* High-contrast athletic vignette for WCAG AAA copy legibility across themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent"
      />

      {/* Bottom-left PUMA-inspired speed typography block */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-14 pt-32 sm:px-6 sm:pb-16 lg:px-10 lg:pb-20">
        <div className="max-w-3xl">
          <p className="hero-stagger inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] text-neutral-200">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0"
              style={{ backgroundColor: "var(--brand-secondary)" }}
            />
            <span>{heroEyebrow}</span>
          </p>

          <h1 className="hero-stagger mt-3 font-display text-6xl font-extrabold uppercase leading-[0.86] tracking-[-0.02em] text-white sm:text-8xl lg:text-[7.5rem]">
            {heroTitle}
          </h1>

          <p className="hero-stagger mt-4 max-w-xl text-base leading-relaxed text-neutral-200 sm:text-lg">
            {heroSubtitle}
          </p>

          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/tienda"
              className="btn-nike inline-flex min-h-[48px] items-center justify-center px-8 py-3 text-[13px]"
            >
              Comprar ahora
            </Link>

            <a
              href="#marcas"
              className="btn-media-outline inline-flex min-h-[48px] items-center justify-center px-8 py-3 text-[13px]"
            >
              Ver marcas
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
