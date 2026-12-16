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
      className="relative flex min-h-[86svh] w-full items-end overflow-hidden bg-[#080808]"
    >
      {/* Full-bleed campaign photography */}
      <img
        src={heroImageUrl}
        alt={`Portada principal de ${storeName}`}
        fetchPriority="high"
        className="hero-bg-img absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Cinematic dark editorial vignette for WCAG AAA copy legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080808]/88 via-[#080808]/35 to-transparent"
      />

      {/* Bottom-left editorial typography block */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-14 pt-32 sm:px-6 sm:pb-16 lg:px-10 lg:pb-20">
        <div className="max-w-3xl">
          <p className="hero-stagger text-xs font-medium uppercase tracking-[0.22em] text-neutral-300">
            {heroEyebrow}
          </p>

          <h1 className="hero-stagger mt-3 font-display text-6xl font-extrabold uppercase leading-[0.88] tracking-[-0.02em] text-white sm:text-8xl lg:text-[7rem]">
            {heroTitle}
          </h1>

          <p className="hero-stagger mt-4 max-w-xl text-base leading-relaxed text-neutral-200 sm:text-lg">
            {heroSubtitle}
          </p>

          <div className="hero-stagger mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/tienda"
              className="btn-nike inline-flex items-center justify-center px-7 py-3 text-[15px]"
            >
              Explorar catálogo
            </Link>

            <a
              href="#marcas"
              className="inline-flex items-center justify-center rounded-full border border-white/30 bg-[#080808]/55 px-7 py-3 text-[15px] font-medium text-white backdrop-blur-md transition-all hover:border-white hover:bg-white/15 active:scale-[0.98]"
            >
              Ver marcas
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
