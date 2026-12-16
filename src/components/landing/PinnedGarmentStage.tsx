"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { getGsap } from "@/lib/gsap";

interface ColorwayStage {
  id: string;
  step: string;
  name: string;
  angleLabel: string;
  swatchHex: string;
  rimGlowHex: string;
  imageUrl: string;
  imageAlt: string;
  headline: string;
  description: string;
  specs: { label: string; value: string }[];
}

const COLORWAY_STAGES: ColorwayStage[] = [
  {
    id: "obsidiana",
    step: "01",
    name: "Obsidiana",
    angleLabel: "0° Frontal",
    swatchHex: "#262626",
    rimGlowHex: "#E5E5E5",
    imageUrl: "/images/hero/aeropulse-volt.jpg",
    imageAlt: "AeroPulse Pro Shell vista frontal 0 grados en acabado Obsidiana",
    headline: "BARRERA IMPERMEABLE DE 3 CAPAS.",
    description:
      "Tejido ripstop termosellado con cremallera estanca y detalles reflectantes sutiles para entrenamientos nocturnos bajo lluvia intensa.",
    specs: [
      { label: "Columna de agua", value: "20,000 mm" },
      { label: "Peso total", value: "240 g" },
      { label: "Ángulo", value: "0° Frontal" },
    ],
  },
  {
    id: "carmesi",
    step: "02",
    name: "Carmesí",
    angleLabel: "60° Perfil",
    swatchHex: "#BE123C",
    rimGlowHex: "#E11D48",
    imageUrl: "/images/hero/aeropulse-crimson.jpg",
    imageAlt: "AeroPulse Pro Shell perfil lateral 60 grados en acabado Carmesí",
    headline: "SILUETA ARTICULADA EN CARRERA.",
    description:
      "Mangas preformadas y paneles laterales elásticos en cuatro direcciones que acompañan el braceo natural sin resistencia al viento.",
    specs: [
      { label: "Elasticidad", value: "4-Way Stretch" },
      { label: "Costuras", value: "Termoselladas" },
      { label: "Ángulo", value: "60° Perfil" },
    ],
  },
  {
    id: "cobalto",
    step: "03",
    name: "Cobalto",
    angleLabel: "145° Dorsal",
    swatchHex: "#0284C7",
    rimGlowHex: "#38BDF8",
    imageUrl: "/images/hero/aeropulse-cobalt.jpg",
    imageAlt: "AeroPulse Pro Shell vista dorsal 145 grados en acabado Cobalto",
    headline: "EVACUACIÓN TÉRMICA POR LÁSER.",
    description:
      "Microperforaciones dorsales ubicadas por mapa de calor corporal para liberar el exceso de vapor manteniendo el núcleo seco.",
    specs: [
      { label: "Transpirabilidad", value: "25,000 g/m²" },
      { label: "Visibilidad", value: "360° Reflect." },
      { label: "Ángulo", value: "145° Dorsal" },
    ],
  },
];

export function PinnedGarmentStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageCardRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<{
    start: number;
    end: number;
  } | null>(null);
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const card = stageCardRef.current;
      if (!section || !card) return;

      const { gsap, ScrollTrigger } = getGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=220%",
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scrollTriggerRef.current = {
                start: self.start,
                end: self.end,
              };
              const nextIdx =
                self.progress < 0.34 ? 0 : self.progress < 0.68 ? 1 : 2;
              if (nextIdx !== activeIndexRef.current) {
                activeIndexRef.current = nextIdx;
                setActiveIndex(nextIdx);
              }
            },
          },
        });

        tl.fromTo(
          card,
          { rotateY: -8, rotateZ: -1.25, scale: 0.96 },
          { rotateY: 9, rotateZ: 1.25, scale: 1.02, ease: "none", duration: 0.5 }
        ).to(card, {
          rotateY: -10,
          rotateZ: -0.9,
          scale: 0.99,
          ease: "none",
          duration: 0.5,
        });

        if (progressBarRef.current) {
          tl.fromTo(
            progressBarRef.current,
            { scaleX: 0.08 },
            { scaleX: 1, ease: "none", duration: 1 },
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
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleSelectStage = (index: number) => {
    activeIndexRef.current = index;
    setActiveIndex(index);

    const bounds = scrollTriggerRef.current;
    if (bounds && bounds.end > bounds.start) {
      const targetProgress = index === 0 ? 0.06 : index === 1 ? 0.5 : 0.92;
      const targetY =
        bounds.start + (bounds.end - bounds.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const activeStage = COLORWAY_STAGES[activeIndex] ?? COLORWAY_STAGES[0];

  return (
    <section
      id="etapa-360"
      ref={sectionRef}
      aria-label="Laboratorio AeroPulse 360 grados"
      className="relative flex min-h-[100svh] items-center overflow-hidden border-y border-[var(--tpd-border)] bg-[var(--tpd-bg)] py-16 lg:py-20"
    >
      {/* Giant subtle architectural watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden text-center"
      >
        <span className="block whitespace-nowrap font-display text-[22vw] font-extrabold uppercase leading-none tracking-[-0.04em] text-[var(--tpd-text)] opacity-[0.035]">
          AEROPULSE
        </span>
      </div>

      {/* Subtle rim spotlight matching active garment colorway */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] blur-[150px] motion-safe:transition-colors motion-safe:duration-700"
        style={{ backgroundColor: activeStage.rimGlowHex }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Minimal editorial top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--tpd-border)] pb-5">
          <p
            className="text-xs font-semibold uppercase tracking-[0.22em]"
            style={{ color: "var(--brand-secondary-text)" }}
          >
            DESTACADO NIKE · ESTUDIO 360°
          </p>
          <p className="font-mono text-xs tabular-nums tracking-[0.16em] text-[var(--tpd-text-muted)]">
            <span className="font-semibold text-[var(--tpd-text)]">
              {activeStage.step}
            </span>{" "}
            — 03
          </p>
        </div>

        {/* Main stage grid */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Centerpiece rotating garment stage inside dark studio capsule */}
          <div className="lg:col-span-6" style={{ perspective: "1200px" }}>
            <div
              ref={stageCardRef}
              className="relative mx-auto max-w-md will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="tpd-media-overlay relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#07080B] shadow-2xl ring-1 ring-[var(--tpd-border)]">
                {COLORWAY_STAGES.map((stage, idx) => (
                  <img
                    key={stage.id}
                    src={stage.imageUrl}
                    alt={stage.imageAlt}
                    className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${
                      idx === activeIndex ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15"
                />

                {/* Minimal angle indicator */}
                <div className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/75 px-3.5 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md">
                  {activeStage.angleLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Right editorial story, swatches & CTA */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--tpd-text-muted)]">
                Acabado {activeStage.name} · {activeStage.angleLabel}
              </p>

              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-[var(--tpd-text)] sm:text-5xl lg:text-6xl">
                {activeStage.headline}
              </h2>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--tpd-text-muted)]">
                {activeStage.description}
              </p>

              {/* Architectural hairline spec strip */}
              <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-[var(--tpd-border)] py-5">
                {activeStage.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-[var(--tpd-text-subtle)]">
                      {spec.label}
                    </dt>
                    <dd className="mt-1.5 font-display text-2xl font-bold uppercase tracking-tight text-[var(--tpd-text)]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Circular Colorway Swatches + Progress + Primary CTA */}
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-xs font-medium text-[var(--tpd-text-muted)]">
                  Colorway:{" "}
                  <span className="font-semibold text-[var(--tpd-text)]">
                    {activeStage.name}
                  </span>
                </p>

                <div
                  role="tablist"
                  aria-label="Seleccionar acabado de AeroPulse Pro Shell"
                  className="flex flex-wrap items-center gap-4"
                >
                  {COLORWAY_STAGES.map((stage, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectStage(idx)}
                        className="group inline-flex items-center gap-2.5 rounded-full py-1 pr-2 text-left transition-colors"
                      >
                        <span
                          className={`h-7 w-7 rounded-full border border-[var(--tpd-border-strong)] transition-all ${
                            isSelected
                              ? "ring-2 ring-[var(--tpd-text)] ring-offset-2 ring-offset-[var(--tpd-bg)]"
                              : "opacity-70 group-hover:opacity-100"
                          }`}
                          style={{ backgroundColor: stage.swatchHex }}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-sm font-medium transition-colors ${
                            isSelected
                              ? "text-[var(--tpd-text)]"
                              : "text-[var(--tpd-text-subtle)] group-hover:text-[var(--tpd-text)]"
                          }`}
                        >
                          {stage.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Minimal scroll progress hairline */}
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--tpd-border)]">
                <div
                  ref={progressBarRef}
                  className="h-full origin-left"
                  style={{
                    transform: `scaleX(${(activeIndex + 1) / COLORWAY_STAGES.length})`,
                    backgroundColor: "var(--brand-secondary, var(--brand-accent))",
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link
                  href="/producto/chaqueta-aeropulse-pro-shell"
                  className="btn-nike inline-flex items-center justify-center px-7 py-3.5 text-sm"
                >
                  Descubrir AeroPulse Pro Shell
                </Link>
                <span className="text-sm font-medium tabular-nums text-[var(--tpd-text-muted)]">
                  $189.00 USD
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
