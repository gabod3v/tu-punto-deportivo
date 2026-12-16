"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowRight,
  Feather,
  Shield,
  Sparkles,
  Wind,
} from "lucide-react";
import { getGsap } from "@/lib/gsap";

const HERO_SPECS = [
  { icon: Feather, value: "240 g", label: "Peso ultraligero" },
  { icon: Shield, value: "20K mm", label: "Membrana 3 capas" },
  { icon: Wind, value: "Láser", label: "Ventilación dorsal" },
  { icon: Sparkles, value: "360°", label: "Visibilidad nocturna" },
];

export function HeroShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const garmentRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const { gsap } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-stagger", {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          clearProps: "transform,opacity",
        }).from(
          garmentRef.current,
          {
            y: 36,
            scale: 0.94,
            opacity: 0,
            duration: 0.9,
            clearProps: "transform,opacity",
          },
          "-=0.48"
        );

        gsap.to(".hero-float", {
          y: -10,
          duration: 2.8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#07080B]"
    >
      {/* Ambient technical grid & spotlight */}
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/4 h-[34rem] w-[34rem] rounded-full bg-[#C6FF00]/12 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-[24rem] w-[24rem] rounded-full bg-[#38BDF8]/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-16">
        {/* Left editorial column */}
        <div className="lg:col-span-7">
          <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6FF00]">
            <span
              className="h-2 w-2 rounded-full bg-[#C6FF00]"
              aria-hidden="true"
            />
            Prenda Insignia · Temporada Nocturna
          </div>

          <h1 className="hero-stagger mt-6 font-display text-6xl font-extrabold uppercase leading-[0.88] tracking-tight text-white sm:text-7xl lg:text-[5.5rem]">
            INGENIERÍA EN{" "}
            <span className="block text-[#C6FF00]">MOVIMIENTO</span>
          </h1>

          <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            Presentamos{" "}
            <strong className="font-semibold text-white">
              AeroPulse Pro Shell
            </strong>
            : membrana ripstop impermeable de 3 capas, ventilación dorsal cortada a láser y
            ajuste ergonómico ultraligero para entrenamientos sin concesiones.
          </p>

          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/producto/chaqueta-aeropulse-pro-shell"
              className="btn-volt inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm uppercase tracking-wider"
            >
              Explorar AeroPulse
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/tienda"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:border-white/35 hover:bg-white/10"
            >
              Ver catálogo completo
            </Link>
          </div>

          {/* Technical specs strip */}
          <dl className="hero-stagger mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HERO_SPECS.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/10 bg-[#101218]/90 px-3.5 py-3 backdrop-blur-sm"
                >
                  <dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/50">
                    <Icon
                      className="h-3.5 w-3.5 text-[#C6FF00]"
                      aria-hidden="true"
                    />
                    <span>{spec.label}</span>
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-white">
                    {spec.value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        {/* Right visual showcase */}
        <div className="lg:col-span-5">
          <div ref={garmentRef} className="relative mx-auto max-w-md lg:max-w-none">
            <div className="hero-float relative overflow-hidden rounded-3xl border border-white/12 bg-[#141720] p-3 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#0A0C12]">
                <img
                  src="/images/hero/aeropulse-volt.jpg"
                  alt="Chaqueta técnica AeroPulse Pro Shell en color Obsidiana y Volt"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080B]/85 via-transparent to-transparent"
                />

                {/* Top badge */}
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full border border-white/15 bg-[#07080B]/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                  <span
                    className="h-2 w-2 rounded-full bg-[#C6FF00]"
                    aria-hidden="true"
                  />
                  Obsidiana / Volt
                </div>

                {/* Bottom info overlay */}
                <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-3 rounded-xl border border-white/12 bg-[#07080B]/80 p-3.5 backdrop-blur-md">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6FF00]">
                      Outdoor · Serie Pro
                    </p>
                    <p className="font-display text-2xl font-bold uppercase leading-none text-white">
                      AeroPulse Pro Shell
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-white/50">
                      Precio
                    </p>
                    <p className="font-display text-2xl font-bold tabular-nums leading-none text-[#C6FF00]">
                      $189.00
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scroll prompt */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-white/10 px-4 py-4 text-xs text-white/55 sm:px-6 lg:px-8">
        <span className="font-mono uppercase tracking-[0.16em]">
          01 / Showcase Técnico
        </span>
        <a
          href="#etapa-360"
          className="inline-flex items-center gap-2 font-medium uppercase tracking-wider text-white/75 transition-colors hover:text-[#C6FF00]"
        >
          <span>Desliza para rotar la prenda</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
