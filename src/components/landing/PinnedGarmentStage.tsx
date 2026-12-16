"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Compass, Layers, Rotate3d } from "lucide-react";
import { getGsap } from "@/lib/gsap";

interface ColorwayStage {
  id: string;
  step: string;
  name: string;
  angleLabel: string;
  accentHex: string;
  imageUrl: string;
  imageAlt: string;
  headline: string;
  description: string;
  specs: { label: string; value: string }[];
}

const COLORWAY_STAGES: ColorwayStage[] = [
  {
    id: "obsidiana-volt",
    step: "01",
    name: "Obsidiana Volt",
    angleLabel: "0° Frontal",
    accentHex: "#C6FF00",
    imageUrl: "/images/hero/aeropulse-volt.jpg",
    imageAlt: "AeroPulse Pro Shell vista frontal 0 grados en Obsidiana Volt",
    headline: "Barrera frontal impermeable",
    description:
      "Tejido ripstop sellado de 3 capas con cremallera estanca y detalles reflectantes en volt eléctrico para visibilidad inmediata en rutas nocturnas.",
    specs: [
      { label: "Columna de agua", value: "20,000 mm" },
      { label: "Peso total", value: "240 g" },
      { label: "Ángulo", value: "0° Frontal" },
    ],
  },
  {
    id: "carmesi-tecnico",
    step: "02",
    name: "Carmesí Técnico",
    angleLabel: "60° Perfil Aerodinámico",
    accentHex: "#F43F5E",
    imageUrl: "/images/hero/aeropulse-crimson.jpg",
    imageAlt: "AeroPulse Pro Shell perfil lateral 60 grados en Carmesí Técnico",
    headline: "Silueta articulada en carrera",
    description:
      "Mangas preformadas y paneles laterales elásticos que acompañan el braceo natural a alta velocidad sin bolsas de aire ni fricción en hombros.",
    specs: [
      { label: "Elasticidad", value: "4-Way Stretch" },
      { label: "Costuras", value: "Termoselladas" },
      { label: "Ángulo", value: "60° Perfil" },
    ],
  },
  {
    id: "cobalto-glacial",
    step: "03",
    name: "Cobalto Glacial",
    angleLabel: "145° Ventilación Dorsal",
    accentHex: "#38BDF8",
    imageUrl: "/images/hero/aeropulse-cobalt.jpg",
    imageAlt: "AeroPulse Pro Shell vista dorsal 145 grados en Cobalto Glacial",
    headline: "Evacuación térmica por láser",
    description:
      "Microperforaciones dorsales posicionadas por mapa de calor corporal para liberar vapor en ascensos prolongados manteniendo el núcleo seco.",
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
            end: "+=240%",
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
          { rotateY: -8, rotateZ: -1.5, scale: 0.96 },
          { rotateY: 9, rotateZ: 1.5, scale: 1.02, ease: "none", duration: 0.5 }
        ).to(card, {
          rotateY: -10,
          rotateZ: -1,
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

        // Capture initial start/end once refreshed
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
      aria-label="Inspección interactiva 360 grados de AeroPulse Pro Shell"
      className="relative flex min-h-[100svh] items-center overflow-hidden border-b border-white/10 bg-[#0A0C12] py-16 lg:py-20"
    >
      {/* Dynamic radial ambient glow synced with active colorway */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[140px] motion-safe:transition-colors motion-safe:duration-500"
        style={{ backgroundColor: activeStage.accentHex }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/55">
              <Rotate3d
                className="h-4 w-4"
                style={{ color: activeStage.accentHex }}
                aria-hidden="true"
              />
              02 / Estudio 360° Interactivo
            </p>
            <h2 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              CADA ÁNGULO.{" "}
              <span style={{ color: activeStage.accentHex }}>
                CERO COMPROMISOS.
              </span>
            </h2>
          </div>

          {/* Interactive colorway selector pills (works with scroll AND reduced motion) */}
          <div
            role="tablist"
            aria-label="Seleccionar acabado de AeroPulse Pro Shell"
            className="flex flex-wrap items-center gap-2"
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
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isSelected
                      ? "border-white/40 bg-white/12 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: stage.accentHex }}
                    aria-hidden="true"
                  />
                  <span>{stage.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main stage layout */}
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
          {/* Centerpiece rotating garment stage */}
          <div
            className="lg:col-span-6"
            style={{ perspective: "1200px" }}
          >
            <div
              ref={stageCardRef}
              className="relative mx-auto max-w-md will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Dynamic accent ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-[2rem] border opacity-55 motion-safe:transition-colors motion-safe:duration-500"
                style={{ borderColor: activeStage.accentHex }}
              />

              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/12 bg-[#141720] shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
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
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080B]/80 via-transparent to-[#07080B]/25"
                />

                {/* Angle telemetry pill */}
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#07080B]/80 px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                  <Compass
                    className="h-3.5 w-3.5"
                    style={{ color: activeStage.accentHex }}
                    aria-hidden="true"
                  />
                  {activeStage.angleLabel}
                </div>

                {/* Step counter badge */}
                <div className="absolute bottom-4 right-4 rounded-xl border border-white/15 bg-[#07080B]/80 px-3 py-1.5 font-mono text-xs font-bold tracking-widest text-white backdrop-blur-md">
                  <span style={{ color: activeStage.accentHex }}>
                    {activeStage.step}
                  </span>{" "}
                  / 03
                </div>
              </div>
            </div>
          </div>

          {/* Right specs & stage story */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#141720] px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/85">
                <Layers
                  className="h-3.5 w-3.5"
                  style={{ color: activeStage.accentHex }}
                  aria-hidden="true"
                />
                <span>
                  Edición {activeStage.name} · {activeStage.angleLabel}
                </span>
              </div>

              <h3 className="mt-5 font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
                {activeStage.headline}
              </h3>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
                {activeStage.description}
              </p>

              <dl className="mt-7 grid grid-cols-3 gap-3">
                {activeStage.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-white/10 bg-[#141720] p-3.5"
                  >
                    <dt className="text-[11px] uppercase tracking-wider text-white/50">
                      {spec.label}
                    </dt>
                    <dd
                      className="mt-1 font-display text-2xl font-bold uppercase"
                      style={{ color: activeStage.accentHex }}
                    >
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Step progress timeline */}
            <div className="space-y-4 border-t border-white/10 pt-6">
              <div className="grid grid-cols-3 gap-2">
                {COLORWAY_STAGES.map((stage, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleSelectStage(idx)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? "border-white/30 bg-white/[0.06]"
                          : "border-white/8 bg-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <span
                        className="font-mono text-xs font-bold"
                        style={{
                          color: active ? stage.accentHex : "rgba(255,255,255,0.5)",
                        }}
                      >
                        {stage.step}
                      </span>
                      <p className="mt-0.5 text-xs font-semibold text-white">
                        {stage.name}
                      </p>
                      <p className="text-[11px] text-white/50">
                        {stage.angleLabel}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Continuous scroll progress track */}
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  ref={progressBarRef}
                  className="h-full origin-left rounded-full motion-safe:transition-colors motion-safe:duration-300"
                  style={{
                    backgroundColor: activeStage.accentHex,
                    transform: `scaleX(${(activeIndex + 1) / COLORWAY_STAGES.length})`,
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Link
                  href="/producto/chaqueta-aeropulse-pro-shell"
                  className="btn-volt inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs uppercase tracking-wider"
                >
                  Configurar talla y comprar
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="font-mono text-xs text-white/45">
                  AeroPulse Pro Shell · $189.00 USD
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
