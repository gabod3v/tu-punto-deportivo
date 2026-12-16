"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  ImageIcon,
  Mail,
  MessageCircle,
  Moon,
  Palette,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";
import { BrandEmblem } from "@/components/layout/Navbar";
import {
  DARK_MAX_BG_LUMINANCE,
  DARK_MAX_SURFACE_LUMINANCE,
  DEFAULT_DARK_THEME_PRESET,
  DEFAULT_LIGHT_THEME_PRESET,
  getContrastRatio,
  getRelativeLuminance,
  LIGHT_MIN_BG_LUMINANCE,
  LIGHT_MIN_SURFACE_LUMINANCE,
  MIN_PRIMARY_CONTRAST,
  parseHexRgb,
  resolveThemeTokens,
  THEME_PRESETS,
  type ThemeMode,
  type ThemePreset,
} from "@/modules/settings/accents";
import {
  DARK_MODE_LUMINANCE_ERROR,
  LIGHT_MODE_LUMINANCE_ERROR,
  PRIMARY_CONTRAST_ERROR,
} from "@/modules/settings/schemas";
import type {
  MappedStoreConfig,
  StoreConfigValues,
} from "@/modules/settings/types";

const HERO_IMAGE_PRESETS = [
  {
    label: "Estudio nocturno (Original)",
    url: "/images/campaigns/hero-main.jpg",
  },
  {
    label: "Campaña running asfalto",
    url: "/images/campaigns/campaign-running.jpg",
  },
] as const;

type FeedbackBanner = {
  type: "success" | "error";
  message: string;
} | null;

type ColorFieldKey =
  | "backgroundColor"
  | "surfaceColor"
  | "accentColor"
  | "secondaryColor"
  | "topBarColor";

const COLOR_FIELDS: readonly ColorFieldKey[] = [
  "backgroundColor",
  "surfaceColor",
  "accentColor",
  "secondaryColor",
  "topBarColor",
] as const;

function toFormValues(config: MappedStoreConfig): StoreConfigValues {
  return {
    storeName: config.storeName,
    shortName: config.shortName,
    tagline: config.tagline,
    footerDescription: config.footerDescription,
    logoUrl: config.logoUrl,
    themeMode: config.themeMode,
    backgroundColor: config.backgroundColor,
    surfaceColor: config.surfaceColor,
    accentColor: config.accentColor,
    secondaryColor: config.secondaryColor,
    topBarColor: config.topBarColor,
    heroEyebrow: config.heroEyebrow,
    heroTitle: config.heroTitle,
    heroSubtitle: config.heroSubtitle,
    heroImageUrl: config.heroImageUrl,
    whatsapp: config.whatsapp,
    instagram: config.instagram,
    supportEmail: config.supportEmail,
  };
}

function isPresetActive(form: StoreConfigValues, preset: ThemePreset): boolean {
  return (
    form.themeMode === preset.themeMode &&
    form.backgroundColor.trim().toUpperCase() ===
      preset.backgroundColor.toUpperCase() &&
    form.surfaceColor.trim().toUpperCase() ===
      preset.surfaceColor.toUpperCase() &&
    form.accentColor.trim().toUpperCase() ===
      preset.accentColor.toUpperCase() &&
    form.secondaryColor.trim().toUpperCase() ===
      preset.secondaryColor.toUpperCase() &&
    form.topBarColor.trim().toUpperCase() === preset.topBarColor.toUpperCase()
  );
}

export function StoreAppearanceManager({
  initialConfig,
}: {
  initialConfig: MappedStoreConfig;
}) {
  const router = useRouter();
  const [form, setForm] = useState<StoreConfigValues>(() =>
    toFormValues(initialConfig)
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<FeedbackBanner>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<
    "logo" | "hero" | null
  >(null);

  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);
  const accentHexInputRef = useRef<HTMLInputElement | null>(null);

  const isAdminSurfaceLight = initialConfig.tokens.isLight;
  const successTextClass = isAdminSurfaceLight
    ? "text-emerald-800"
    : "text-emerald-200";
  const successIconClass = isAdminSurfaceLight
    ? "text-emerald-600"
    : "text-emerald-400";
  const errorTextClass = isAdminSurfaceLight
    ? "text-rose-800"
    : "text-rose-200";
  const errorInlineClass = isAdminSurfaceLight
    ? "text-rose-600"
    : "text-rose-400";

  // Live format & WCAG validations
  const bgTrim = form.backgroundColor.trim();
  const surfaceTrim = form.surfaceColor.trim();
  const accentTrim = form.accentColor.trim();
  const secondaryTrim = form.secondaryColor.trim();
  const topBarTrim = form.topBarColor.trim();

  const isBgHexValid = parseHexRgb(bgTrim) !== null;
  const isSurfaceHexValid = parseHexRgb(surfaceTrim) !== null;
  const isAccentHexValid = parseHexRgb(accentTrim) !== null;
  const isSecondaryHexValid = parseHexRgb(secondaryTrim) !== null;
  const isTopBarHexValid = parseHexRgb(topBarTrim) !== null;

  const bgLuminance = isBgHexValid ? getRelativeLuminance(bgTrim) : 0;
  const surfaceLuminance = isSurfaceHexValid
    ? getRelativeLuminance(surfaceTrim)
    : 0;

  const isBgLuminanceValid =
    isBgHexValid &&
    (form.themeMode === "oscuro"
      ? bgLuminance <= DARK_MAX_BG_LUMINANCE
      : bgLuminance >= LIGHT_MIN_BG_LUMINANCE);

  const isSurfaceLuminanceValid =
    isSurfaceHexValid &&
    (form.themeMode === "oscuro"
      ? surfaceLuminance <= DARK_MAX_SURFACE_LUMINANCE
      : surfaceLuminance >= LIGHT_MIN_SURFACE_LUMINANCE);

  const primaryContrast =
    isAccentHexValid && isBgHexValid
      ? Math.round(getContrastRatio(accentTrim, bgTrim) * 100) / 100
      : 0;
  const isPrimaryContrastValid =
    isAccentHexValid &&
    isBgHexValid &&
    primaryContrast >= MIN_PRIMARY_CONTRAST;

  const secondaryContrastOnBg =
    isSecondaryHexValid && isBgHexValid
      ? Math.round(getContrastRatio(secondaryTrim, bgTrim) * 100) / 100
      : 0;

  const liveTokens = resolveThemeTokens({
    themeMode: form.themeMode,
    backgroundColor: bgTrim,
    surfaceColor: surfaceTrim,
    accentColor: accentTrim,
    secondaryColor: secondaryTrim,
    topBarColor: topBarTrim,
  });

  const darkPresets = THEME_PRESETS.filter((p) => p.themeMode === "oscuro");
  const lightPresets = THEME_PRESETS.filter((p) => p.themeMode === "claro");

  function clearColorErrors() {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.themeMode;
      for (const key of COLOR_FIELDS) {
        delete next[key];
      }
      return next;
    });
  }

  function updateField<K extends keyof StoreConfigValues>(
    key: K,
    value: StoreConfigValues[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handleSelectThemeMode(nextMode: ThemeMode) {
    setForm((prev) => {
      const bgValid = parseHexRgb(prev.backgroundColor) !== null;
      const surfValid = parseHexRgb(prev.surfaceColor) !== null;
      const curBgLum = bgValid ? getRelativeLuminance(prev.backgroundColor) : -1;
      const curSurfLum = surfValid
        ? getRelativeLuminance(prev.surfaceColor)
        : -1;

      if (nextMode === "claro") {
        const needsLightDefaults =
          !bgValid ||
          !surfValid ||
          curBgLum < LIGHT_MIN_BG_LUMINANCE ||
          curSurfLum < LIGHT_MIN_SURFACE_LUMINANCE;

        if (needsLightDefaults) {
          return {
            ...prev,
            themeMode: "claro",
            backgroundColor: DEFAULT_LIGHT_THEME_PRESET.backgroundColor,
            surfaceColor: DEFAULT_LIGHT_THEME_PRESET.surfaceColor,
            accentColor: DEFAULT_LIGHT_THEME_PRESET.accentColor,
            secondaryColor: DEFAULT_LIGHT_THEME_PRESET.secondaryColor,
            topBarColor: DEFAULT_LIGHT_THEME_PRESET.topBarColor,
          };
        }
        return { ...prev, themeMode: "claro" };
      }

      const needsDarkDefaults =
        !bgValid ||
        !surfValid ||
        curBgLum > DARK_MAX_BG_LUMINANCE ||
        curSurfLum > DARK_MAX_SURFACE_LUMINANCE;

      if (needsDarkDefaults) {
        return {
          ...prev,
          themeMode: "oscuro",
          backgroundColor: DEFAULT_DARK_THEME_PRESET.backgroundColor,
          surfaceColor: DEFAULT_DARK_THEME_PRESET.surfaceColor,
          accentColor: DEFAULT_DARK_THEME_PRESET.accentColor,
          secondaryColor: DEFAULT_DARK_THEME_PRESET.secondaryColor,
          topBarColor: DEFAULT_DARK_THEME_PRESET.topBarColor,
        };
      }
      return { ...prev, themeMode: "oscuro" };
    });

    clearColorErrors();
  }

  function applyThemePreset(preset: ThemePreset) {
    setForm((prev) => ({
      ...prev,
      themeMode: preset.themeMode,
      backgroundColor: preset.backgroundColor,
      surfaceColor: preset.surfaceColor,
      accentColor: preset.accentColor,
      secondaryColor: preset.secondaryColor,
      topBarColor: preset.topBarColor,
    }));
    clearColorErrors();
  }

  async function handleFileUpload(
    event: ChangeEvent<HTMLInputElement>,
    target: "logo" | "hero"
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingTarget(target);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/settings/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        setFeedback({
          type: "error",
          message:
            payload.error ?? "No se pudo subir el archivo seleccionado.",
        });
        return;
      }

      if (target === "logo") {
        updateField("logoUrl", payload.url);
        setFeedback({
          type: "success",
          message:
            "Logo cargado correctamente. Haz clic en «Guardar configuración» para publicarlo en la tienda.",
        });
      } else {
        updateField("heroImageUrl", payload.url);
        setFeedback({
          type: "success",
          message:
            "Imagen de portada cargada. Haz clic en «Guardar configuración» para publicarla en la tienda.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Error de red al subir la imagen. Intenta nuevamente.",
      });
    } finally {
      setUploadingTarget(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const localErrors: Record<string, string[]> = {};
    const hexChecks: Array<[ColorFieldKey, boolean]> = [
      ["backgroundColor", isBgHexValid],
      ["surfaceColor", isSurfaceHexValid],
      ["accentColor", isAccentHexValid],
      ["secondaryColor", isSecondaryHexValid],
      ["topBarColor", isTopBarHexValid],
    ];

    for (const [key, ok] of hexChecks) {
      if (!ok) {
        localErrors[key] = [
          "Ingresa un color hexadecimal válido en formato #RRGGBB.",
        ];
      }
    }

    if (isBgHexValid && !isBgLuminanceValid) {
      localErrors.backgroundColor = [
        form.themeMode === "oscuro"
          ? DARK_MODE_LUMINANCE_ERROR
          : LIGHT_MODE_LUMINANCE_ERROR,
      ];
    }

    if (isSurfaceHexValid && !isSurfaceLuminanceValid) {
      localErrors.surfaceColor = [
        form.themeMode === "oscuro"
          ? DARK_MODE_LUMINANCE_ERROR
          : LIGHT_MODE_LUMINANCE_ERROR,
      ];
    }

    if (isAccentHexValid && isBgHexValid && !isPrimaryContrastValid) {
      localErrors.accentColor = [PRIMARY_CONTRAST_ERROR];
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...localErrors }));
      const firstMessage =
        Object.values(localErrors)[0]?.[0] ??
        "Revisa la paleta de colores antes de guardar.";
      setFeedback({
        type: "error",
        message: firstMessage,
      });
      if (localErrors.accentColor) {
        accentHexInputRef.current?.focus();
      }
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        config?: MappedStoreConfig;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!response.ok || !payload.config) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setFeedback({
          type: "error",
          message:
            payload.error ??
            "No pudimos guardar los cambios. Revisa los campos marcados.",
        });
        return;
      }

      setForm(toFormValues(payload.config));
      setFieldErrors({});
      setFeedback({
        type: "success",
        message:
          "Tema y configuración guardados y aplicados en toda la tienda en tiempo real.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Error de conexión al guardar la configuración.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleResetTemplate() {
    setFeedback(null);
    setIsResetting(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset-template" }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        config?: MappedStoreConfig;
        error?: string;
      };

      if (!response.ok || !payload.config) {
        setFeedback({
          type: "error",
          message:
            payload.error ??
            "No pudimos restaurar los valores originales del template.",
        });
        return;
      }

      setForm(toFormValues(payload.config));
      setFieldErrors({});
      setFeedback({
        type: "success",
        message:
          "Valores originales del template Tu Punto Deportivo (Nike Editorial Oscuro) restaurados.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Error de conexión al restaurar el template.",
      });
    } finally {
      setIsResetting(false);
    }
  }

  const previewStoreName = form.storeName.trim() || "Tu Punto Deportivo";
  const previewShortName = form.shortName.trim() || "TU PUNTO";
  const previewTagline = form.tagline.trim() || "Tienda Multimarca";
  const previewFooterDesc =
    form.footerDescription.trim() ||
    "Curaduría multimarca de indumentaria, calzado y equipamiento técnico.";
  const previewHeroEyebrow =
    form.heroEyebrow.trim() || "DISTRIBUIDORA MULTIMARCA · COLECCIÓN OFICIAL";
  const previewHeroTitle =
    form.heroTitle.trim() || "LAS MEJORES MARCAS. UN SOLO PUNTO.";
  const previewHeroSubtitle =
    form.heroSubtitle.trim() ||
    "Curaduría deportiva de Nike, Adidas, On Cloud, Puma, Under Armour y New Balance.";
  const previewHeroImage =
    form.heroImageUrl.trim() || "/images/campaigns/hero-main.jpg";

  function renderPresetCard(preset: ThemePreset) {
    const active = isPresetActive(form, preset);
    const swatches = [
      { label: "Fondo", hex: preset.backgroundColor },
      { label: "Superficie", hex: preset.surfaceColor },
      { label: "Primario", hex: preset.accentColor },
      { label: "Secundario", hex: preset.secondaryColor },
      { label: "Barra superior", hex: preset.topBarColor },
    ];

    return (
      <button
        key={preset.id}
        type="button"
        aria-pressed={active}
        onClick={() => applyThemePreset(preset)}
        className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
          active
            ? "border-[var(--brand-accent)] bg-[var(--tpd-tile)] ring-1 ring-[var(--brand-accent)]"
            : "border-[var(--tpd-border)] bg-[var(--tpd-input)] hover:border-[var(--tpd-border-strong)]"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block truncate text-xs font-semibold text-[var(--tpd-text)]">
              {preset.name}
            </span>
            <span className="mt-0.5 block text-[11px] text-[var(--tpd-text-muted)]">
              {preset.themeMode === "claro" ? "Base clara" : "Base oscura"}
            </span>
          </div>

          {active ? (
            <span
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: liveTokens.accent,
                color: liveTokens.accentFg,
                forcedColorAdjust: "none",
              }}
            >
              <Check className="h-3 w-3" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <div
          className="flex items-center gap-1.5"
          aria-label="Muestra de 5 colores de la paleta"
        >
          {swatches.map((swatch) => (
            <span
              key={`${preset.id}-${swatch.label}`}
              title={`${swatch.label}: ${swatch.hex}`}
              aria-label={`${swatch.label}: ${swatch.hex}`}
              className="h-6 w-6 rounded-full border border-neutral-500/35 shadow-inner"
              style={{
                backgroundColor: swatch.hex,
                forcedColorAdjust: "none",
              }}
            />
          ))}
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-6">
      {/* Architectural Theme Engine Callout */}
      <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--tpd-border-strong)] bg-[var(--tpd-tile)] text-[var(--tpd-text)]">
              <Palette className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-[var(--tpd-text)]">
                Motor de Temas Claro / Oscuro + Paleta de 5 Colores con
                Guardarraíles WCAG
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                Alterna entre base oscura editorial o base blanca luminosa,
                aplica cualquiera de las 8 paletas curadas en un clic o ajusta
                cada superficie con cálculo automático de texto legible.
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-bg)] px-3 py-1.5 text-xs font-medium text-[var(--tpd-text-muted)] sm:self-center">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>White-Label Engine v2</span>
          </span>
        </div>
      </div>

      {/* Live Accessible Status Banner */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {feedback ? (
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              feedback.type === "success"
                ? `border-emerald-500/40 bg-emerald-500/12 ${successTextClass}`
                : `border-rose-500/40 bg-rose-500/12 ${errorTextClass}`
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${successIconClass}`}
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className={`mt-0.5 h-4 w-4 shrink-0 ${errorInlineClass}`}
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
        ) : null}
      </div>

      {/* 2-Column Layout: Controls Left + Sticky Live Preview Right */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          aria-label="Configuración de apariencia, tema y marca"
          className="space-y-6 lg:col-span-7"
          noValidate
        >
          {/* Section 1: Tema Base & Paleta de 5 Colores */}
          <fieldset className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-[var(--tpd-text)]">
              1. Tema base y paleta de colores
            </legend>
            <p className="mt-1 text-xs text-[var(--tpd-text-muted)]">
              Selecciona primero la atmósfera base de la tienda (oscura o clara),
              aplica un preset completo o personaliza los 5 roles cromáticos.
            </p>

            {/* 1A: Modo de Tema Base (2 Prominent Selector Cards) */}
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)]">
                Modo de tema base
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={form.themeMode === "oscuro"}
                  onClick={() => handleSelectThemeMode("oscuro")}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                    form.themeMode === "oscuro"
                      ? "border-[var(--brand-accent)] bg-[var(--tpd-tile)] ring-1 ring-[var(--brand-accent)]"
                      : "border-[var(--tpd-border)] bg-[var(--tpd-input)] hover:border-[var(--tpd-border-strong)]"
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#080808] text-white"
                    style={{ forcedColorAdjust: "none" }}
                  >
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--tpd-text)]">
                        Modo Oscuro (Fondo Negro)
                      </span>
                      {form.themeMode === "oscuro" ? (
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${successIconClass}`}
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                      Estética nocturna de alto impacto con texto blanco nítido
                      y tarjetas grafito.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  aria-pressed={form.themeMode === "claro"}
                  onClick={() => handleSelectThemeMode("claro")}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                    form.themeMode === "claro"
                      ? "border-[var(--brand-accent)] bg-[var(--tpd-tile)] ring-1 ring-[var(--brand-accent)]"
                      : "border-[var(--tpd-border)] bg-[var(--tpd-input)] hover:border-[var(--tpd-border-strong)]"
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/15 bg-[#FFFFFF] text-[#111111]"
                    style={{ forcedColorAdjust: "none" }}
                  >
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--tpd-text)]">
                        Modo Claro (Fondo Blanco)
                      </span>
                      {form.themeMode === "claro" ? (
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${successIconClass}`}
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                      Editorial limpio de galería comercial con lienzo claro y
                      tipografía tinta oscura.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* 1B: 8 Curated Full-Theme Presets */}
            <div className="mt-6 space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)]">
                    Paletas completas oscuras (4 presets)
                  </p>
                  <span className="text-[11px] text-[var(--tpd-text-muted)]">
                    Fondo · Superficie · Primario · Secundario · Barra
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {darkPresets.map(renderPresetCard)}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)]">
                  Paletas completas claras (4 presets)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {lightPresets.map(renderPresetCard)}
                </div>
              </div>
            </div>

            {/* 1C: 5 Granular Color Slots */}
            <div className="mt-6 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)]">
                Personalización detallada de colores (5 roles)
              </p>

              {/* Slot 1: backgroundColor */}
              <div className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <label htmlFor="cfg-bg-picker" className="sr-only">
                      Selector visual de color de fondo principal
                    </label>
                    <input
                      id="cfg-bg-picker"
                      type="color"
                      value={isBgHexValid ? bgTrim : liveTokens.bg}
                      onChange={(e) =>
                        updateField(
                          "backgroundColor",
                          e.target.value.toUpperCase()
                        )
                      }
                      className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] p-1"
                    />
                    <div>
                      <label
                        htmlFor="cfg-bg-hex"
                        className="block text-xs font-semibold text-[var(--tpd-text)]"
                      >
                        1. Color de fondo principal
                      </label>
                      <p className="text-[11px] text-[var(--tpd-text-muted)]">
                        Lienzo general de todas las páginas (
                        <code className="font-mono">--tpd-bg</code>)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      id="cfg-bg-hex"
                      name="backgroundColor"
                      type="text"
                      maxLength={7}
                      value={form.backgroundColor}
                      onChange={(e) =>
                        updateField("backgroundColor", e.target.value)
                      }
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-invalid={
                        Boolean(fieldErrors.backgroundColor) ||
                        !isBgLuminanceValid
                      }
                      placeholder={
                        form.themeMode === "claro" ? "#FFFFFF" : "#080808"
                      }
                      className="min-h-[38px] w-28 rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-2.5 py-1 font-mono text-xs uppercase text-[var(--tpd-text)]"
                    />
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        isBgLuminanceValid
                          ? `border-emerald-500/40 bg-emerald-500/12 ${successTextClass}`
                          : `border-rose-500/40 bg-rose-500/12 ${errorTextClass}`
                      }`}
                    >
                      {isBgLuminanceValid ? (
                        <>
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${successIconClass}`}
                            aria-hidden="true"
                          />
                          <span>Luminancia OK</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle
                            className={`h-3.5 w-3.5 ${errorInlineClass}`}
                            aria-hidden="true"
                          />
                          <span>
                            {form.themeMode === "oscuro"
                              ? "Usa tono oscuro"
                              : "Usa tono claro"}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
                {fieldErrors.backgroundColor?.[0] ? (
                  <p className={`mt-2 text-xs ${errorInlineClass}`}>
                    {fieldErrors.backgroundColor[0]}
                  </p>
                ) : null}
              </div>

              {/* Slot 2: surfaceColor */}
              <div className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <label htmlFor="cfg-surface-picker" className="sr-only">
                      Selector visual de color de superficies y tarjetas
                    </label>
                    <input
                      id="cfg-surface-picker"
                      type="color"
                      value={
                        isSurfaceHexValid ? surfaceTrim : liveTokens.surface
                      }
                      onChange={(e) =>
                        updateField(
                          "surfaceColor",
                          e.target.value.toUpperCase()
                        )
                      }
                      className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] p-1"
                    />
                    <div>
                      <label
                        htmlFor="cfg-surface-hex"
                        className="block text-xs font-semibold text-[var(--tpd-text)]"
                      >
                        2. Color de superficies y tarjetas
                      </label>
                      <p className="text-[11px] text-[var(--tpd-text-muted)]">
                        Tarjetas, paneles, carrito lateral y pie (
                        <code className="font-mono">--tpd-surface</code>)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      id="cfg-surface-hex"
                      name="surfaceColor"
                      type="text"
                      maxLength={7}
                      value={form.surfaceColor}
                      onChange={(e) =>
                        updateField("surfaceColor", e.target.value)
                      }
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-invalid={
                        Boolean(fieldErrors.surfaceColor) ||
                        !isSurfaceLuminanceValid
                      }
                      placeholder={
                        form.themeMode === "claro" ? "#F5F5F5" : "#121212"
                      }
                      className="min-h-[38px] w-28 rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-2.5 py-1 font-mono text-xs uppercase text-[var(--tpd-text)]"
                    />
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        isSurfaceLuminanceValid
                          ? `border-emerald-500/40 bg-emerald-500/12 ${successTextClass}`
                          : `border-rose-500/40 bg-rose-500/12 ${errorTextClass}`
                      }`}
                    >
                      {isSurfaceLuminanceValid ? (
                        <>
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${successIconClass}`}
                            aria-hidden="true"
                          />
                          <span>Luminancia OK</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle
                            className={`h-3.5 w-3.5 ${errorInlineClass}`}
                            aria-hidden="true"
                          />
                          <span>
                            {form.themeMode === "oscuro"
                              ? "Usa tono oscuro"
                              : "Usa tono claro"}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
                {fieldErrors.surfaceColor?.[0] ? (
                  <p className={`mt-2 text-xs ${errorInlineClass}`}>
                    {fieldErrors.surfaceColor[0]}
                  </p>
                ) : null}
              </div>

              {/* Slot 3: accentColor + WCAG Badge vs backgroundColor */}
              <div className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <label htmlFor="cfg-accent-picker" className="sr-only">
                      Selector visual de color primario
                    </label>
                    <input
                      id="cfg-accent-picker"
                      type="color"
                      value={isAccentHexValid ? accentTrim : liveTokens.accent}
                      onChange={(e) =>
                        updateField("accentColor", e.target.value.toUpperCase())
                      }
                      className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] p-1"
                    />
                    <div>
                      <label
                        htmlFor="cfg-accent-hex"
                        className="block text-xs font-semibold text-[var(--tpd-text)]"
                      >
                        3. Color primario (botones y acciones)
                      </label>
                      <p className="text-[11px] text-[var(--tpd-text-muted)]">
                        CTAs principales, tallas activas y contador de bolsa (
                        <code className="font-mono">--brand-accent</code>)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={accentHexInputRef}
                      id="cfg-accent-hex"
                      name="accentColor"
                      type="text"
                      maxLength={7}
                      value={form.accentColor}
                      onChange={(e) =>
                        updateField("accentColor", e.target.value)
                      }
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-invalid={
                        Boolean(fieldErrors.accentColor) ||
                        !isPrimaryContrastValid
                      }
                      aria-describedby="accent-contrast-readout"
                      placeholder={
                        form.themeMode === "claro" ? "#111111" : "#FFFFFF"
                      }
                      className="min-h-[38px] w-28 rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-2.5 py-1 font-mono text-xs uppercase text-[var(--tpd-text)]"
                    />

                    <span
                      id="accent-contrast-readout"
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        isPrimaryContrastValid
                          ? `border-emerald-500/40 bg-emerald-500/12 ${successTextClass}`
                          : `border-rose-500/40 bg-rose-500/12 ${errorTextClass}`
                      }`}
                    >
                      {isPrimaryContrastValid ? (
                        <>
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${successIconClass}`}
                            aria-hidden="true"
                          />
                          <span>
                            WCAG {primaryContrast.toFixed(2)}:1 · Aprobado
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertCircle
                            className={`h-3.5 w-3.5 ${errorInlineClass}`}
                            aria-hidden="true"
                          />
                          <span>
                            {isAccentHexValid && isBgHexValid
                              ? `${primaryContrast.toFixed(2)}:1 (< 3.2:1)`
                              : "Mín. 3.2:1"}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
                {fieldErrors.accentColor?.[0] ? (
                  <p className={`mt-2 text-xs ${errorInlineClass}`}>
                    {fieldErrors.accentColor[0]}
                  </p>
                ) : null}
              </div>

              {/* Slot 4: secondaryColor */}
              <div className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <label htmlFor="cfg-secondary-picker" className="sr-only">
                      Selector visual de color secundario
                    </label>
                    <input
                      id="cfg-secondary-picker"
                      type="color"
                      value={
                        isSecondaryHexValid
                          ? secondaryTrim
                          : liveTokens.secondary
                      }
                      onChange={(e) =>
                        updateField(
                          "secondaryColor",
                          e.target.value.toUpperCase()
                        )
                      }
                      className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] p-1"
                    />
                    <div>
                      <label
                        htmlFor="cfg-secondary-hex"
                        className="block text-xs font-semibold text-[var(--tpd-text)]"
                      >
                        4. Color secundario (etiquetas, detalles y barras)
                      </label>
                      <p className="text-[11px] text-[var(--tpd-text-muted)]">
                        Eyebrows de marca, barra de envío gratis y badges (
                        <code className="font-mono">--brand-secondary</code>)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      id="cfg-secondary-hex"
                      name="secondaryColor"
                      type="text"
                      maxLength={7}
                      value={form.secondaryColor}
                      onChange={(e) =>
                        updateField("secondaryColor", e.target.value)
                      }
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-invalid={
                        Boolean(fieldErrors.secondaryColor) ||
                        !isSecondaryHexValid
                      }
                      placeholder="#E5E5E5"
                      className="min-h-[38px] w-28 rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-2.5 py-1 font-mono text-xs uppercase text-[var(--tpd-text)]"
                    />
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--tpd-border)] bg-[var(--tpd-input)] px-2.5 py-1 text-[11px] text-[var(--tpd-text-muted)]">
                      {secondaryContrastOnBg >= MIN_PRIMARY_CONTRAST
                        ? `Texto directo (${secondaryContrastOnBg.toFixed(1)}:1)`
                        : "Texto auto-protegido"}
                    </span>
                  </div>
                </div>
                {fieldErrors.secondaryColor?.[0] ? (
                  <p className={`mt-2 text-xs ${errorInlineClass}`}>
                    {fieldErrors.secondaryColor[0]}
                  </p>
                ) : null}
              </div>

              {/* Slot 5: topBarColor */}
              <div className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <label htmlFor="cfg-topbar-picker" className="sr-only">
                      Selector visual de color de barra superior y anuncios
                    </label>
                    <input
                      id="cfg-topbar-picker"
                      type="color"
                      value={
                        isTopBarHexValid ? topBarTrim : liveTokens.topBarBg
                      }
                      onChange={(e) =>
                        updateField("topBarColor", e.target.value.toUpperCase())
                      }
                      className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] p-1"
                    />
                    <div>
                      <label
                        htmlFor="cfg-topbar-hex"
                        className="block text-xs font-semibold text-[var(--tpd-text)]"
                      >
                        5. Color de barra superior y anuncios
                      </label>
                      <p className="text-[11px] text-[var(--tpd-text-muted)]">
                        Franja superior de utilidad y promociones (
                        <code className="font-mono">--tpd-topbar-bg</code>)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      id="cfg-topbar-hex"
                      name="topBarColor"
                      type="text"
                      maxLength={7}
                      value={form.topBarColor}
                      onChange={(e) =>
                        updateField("topBarColor", e.target.value)
                      }
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-invalid={
                        Boolean(fieldErrors.topBarColor) || !isTopBarHexValid
                      }
                      placeholder="#111111"
                      className="min-h-[38px] w-28 rounded-lg border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-2.5 py-1 font-mono text-xs uppercase text-[var(--tpd-text)]"
                    />
                    <span
                      className="inline-flex items-center rounded-lg border border-neutral-500/30 px-2.5 py-1 font-mono text-[11px] font-medium"
                      style={{
                        backgroundColor: liveTokens.topBarBg,
                        color: liveTokens.topBarFg,
                        forcedColorAdjust: "none",
                      }}
                    >
                      Texto {liveTokens.topBarFg}
                    </span>
                  </div>
                </div>
                {fieldErrors.topBarColor?.[0] ? (
                  <p className={`mt-2 text-xs ${errorInlineClass}`}>
                    {fieldErrors.topBarColor[0]}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          {/* Section 2: Identidad de marca */}
          <fieldset className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-[var(--tpd-text)]">
              2. Identidad de marca
            </legend>
            <p className="mt-1 text-xs text-[var(--tpd-text-muted)]">
              Define cómo aparece el nombre de la tienda en cabecera, metadatos
              SEO, panel administrativo y pie de página.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cfg-store-name"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Nombre de la tienda <span aria-hidden="true">*</span>
                </label>
                <input
                  id="cfg-store-name"
                  name="storeName"
                  type="text"
                  required
                  maxLength={80}
                  value={form.storeName}
                  onChange={(e) => updateField("storeName", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.storeName)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                  placeholder="Ej. Zona Sport Pro"
                />
                {fieldErrors.storeName?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.storeName[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-short-name"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Nombre corto en cabecera <span aria-hidden="true">*</span>
                </label>
                <input
                  id="cfg-short-name"
                  name="shortName"
                  type="text"
                  required
                  maxLength={24}
                  value={form.shortName}
                  onChange={(e) => updateField("shortName", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.shortName)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 font-display text-base font-bold uppercase tracking-[0.08em] text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                  placeholder="Ej. ZONA SPORT"
                />
                {fieldErrors.shortName?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.shortName[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="cfg-tagline"
                className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
              >
                Eslogan comercial <span aria-hidden="true">*</span>
              </label>
              <input
                id="cfg-tagline"
                name="tagline"
                type="text"
                required
                maxLength={80}
                value={form.tagline}
                onChange={(e) => updateField("tagline", e.target.value)}
                aria-invalid={Boolean(fieldErrors.tagline)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                placeholder="Ej. Multimarca Oficial"
              />
              {fieldErrors.tagline?.[0] ? (
                <p className={`mt-1 text-xs ${errorInlineClass}`}>
                  {fieldErrors.tagline[0]}
                </p>
              ) : null}
            </div>

            <div className="mt-4">
              <label
                htmlFor="cfg-footer-description"
                className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
              >
                Descripción en pie de página <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="cfg-footer-description"
                name="footerDescription"
                required
                rows={3}
                maxLength={320}
                value={form.footerDescription}
                onChange={(e) =>
                  updateField("footerDescription", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.footerDescription)}
                className="w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                placeholder="Resumen editorial de la propuesta comercial de la tienda..."
              />
              {fieldErrors.footerDescription?.[0] ? (
                <p className={`mt-1 text-xs ${errorInlineClass}`}>
                  {fieldErrors.footerDescription[0]}
                </p>
              ) : null}
            </div>

            {/* Logo upload + URL + Geometric Emblem Fallback */}
            <div className="mt-5 rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="cfg-logo-url"
                    className="block text-xs font-medium text-[var(--tpd-text)]"
                  >
                    Logotipo de cabecera (opcional)
                  </label>
                  <p className="mt-0.5 text-xs text-[var(--tpd-text-muted)]">
                    PNG, JPG, WEBP o SVG seguro (máx. 2 MB). Si está vacío se
                    usa el isotipo geométrico original.
                  </p>
                </div>

                <div
                  className="flex h-11 items-center gap-2.5 rounded-xl border px-3.5"
                  style={{
                    backgroundColor: liveTokens.bg,
                    borderColor: liveTokens.border,
                    color: liveTokens.text,
                    forcedColorAdjust: "none",
                  }}
                >
                  {form.logoUrl.trim() ? (
                    <img
                      src={form.logoUrl}
                      alt="Vista previa del logo"
                      className="h-6 w-auto max-w-[110px] object-contain"
                    />
                  ) : (
                    <BrandEmblem className="h-5 w-8" />
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="cfg-logo-url"
                  name="logoUrl"
                  type="text"
                  value={form.logoUrl}
                  onChange={(e) => updateField("logoUrl", e.target.value)}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldErrors.logoUrl)}
                  placeholder="/uploads/brand-logo.svg o https://..."
                  className="min-h-[42px] flex-1 rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2 text-xs text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                />

                <input
                  ref={logoFileInputRef}
                  id="cfg-logo-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => handleFileUpload(e, "logo")}
                  className="sr-only"
                />

                <button
                  type="button"
                  disabled={uploadingTarget !== null}
                  onClick={() => logoFileInputRef.current?.click()}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-4 py-2 text-xs font-medium text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-surface)] disabled:opacity-45"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploadingTarget === "logo" ? "Subiendo..." : "Subir logo"}
                  </span>
                </button>
              </div>

              {fieldErrors.logoUrl?.[0] ? (
                <p className={`mt-1.5 text-xs ${errorInlineClass}`}>
                  {fieldErrors.logoUrl[0]}
                </p>
              ) : null}

              {form.logoUrl.trim() ? (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => updateField("logoUrl", "")}
                    className="text-xs font-medium text-[var(--tpd-text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--tpd-text)]"
                  >
                    Usar isotipo geométrico original
                  </button>
                </div>
              ) : null}
            </div>
          </fieldset>

          {/* Section 3: Portada principal (Hero) */}
          <fieldset className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-[var(--tpd-text)]">
              3. Portada principal (Hero)
            </legend>
            <p className="mt-1 text-xs text-[var(--tpd-text-muted)]">
              Titulares y fotografía a pantalla completa en la página de inicio.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="cfg-hero-eyebrow"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Etiqueta superior (Eyebrow) <span aria-hidden="true">*</span>
                </label>
                <input
                  id="cfg-hero-eyebrow"
                  name="heroEyebrow"
                  type="text"
                  required
                  maxLength={90}
                  value={form.heroEyebrow}
                  onChange={(e) => updateField("heroEyebrow", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.heroEyebrow)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                />
                {fieldErrors.heroEyebrow?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.heroEyebrow[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-hero-title"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Título principal <span aria-hidden="true">*</span>
                </label>
                <input
                  id="cfg-hero-title"
                  name="heroTitle"
                  type="text"
                  required
                  maxLength={120}
                  value={form.heroTitle}
                  onChange={(e) => updateField("heroTitle", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.heroTitle)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 font-display text-lg font-bold uppercase tracking-wide text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                />
                {fieldErrors.heroTitle?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.heroTitle[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-hero-subtitle"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Subtítulo editorial <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="cfg-hero-subtitle"
                  name="heroSubtitle"
                  required
                  rows={2}
                  maxLength={260}
                  value={form.heroSubtitle}
                  onChange={(e) => updateField("heroSubtitle", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.heroSubtitle)}
                  className="w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                />
                {fieldErrors.heroSubtitle?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.heroSubtitle[0]}
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4">
                <label
                  htmlFor="cfg-hero-image-url"
                  className="mb-1 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Imagen de portada <span aria-hidden="true">*</span>
                </label>
                <p className="mb-3 text-xs text-[var(--tpd-text-muted)]">
                  Elige una fotografía editorial incluida o sube la campaña
                  propia del cliente (máx. 2 MB).
                </p>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="cfg-hero-image-url"
                    name="heroImageUrl"
                    type="text"
                    required
                    value={form.heroImageUrl}
                    onChange={(e) =>
                      updateField("heroImageUrl", e.target.value)
                    }
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={Boolean(fieldErrors.heroImageUrl)}
                    className="min-h-[42px] flex-1 rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2 text-xs text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                  />

                  <input
                    ref={heroFileInputRef}
                    id="cfg-hero-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleFileUpload(e, "hero")}
                    className="sr-only"
                  />

                  <button
                    type="button"
                    disabled={uploadingTarget !== null}
                    onClick={() => heroFileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-4 py-2 text-xs font-medium text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-surface)] disabled:opacity-45"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {uploadingTarget === "hero"
                        ? "Subiendo..."
                        : "Subir portada"}
                    </span>
                  </button>
                </div>

                {fieldErrors.heroImageUrl?.[0] ? (
                  <p className={`mt-1.5 text-xs ${errorInlineClass}`}>
                    {fieldErrors.heroImageUrl[0]}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {HERO_IMAGE_PRESETS.map((preset) => {
                    const active = form.heroImageUrl.trim() === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => updateField("heroImageUrl", preset.url)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]"
                            : "border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] text-[var(--tpd-text-muted)] hover:text-[var(--tpd-text)]"
                        }`}
                      >
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </fieldset>

          {/* Section 4: Contacto y redes */}
          <fieldset className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-[var(--tpd-text)]">
              4. Contacto y redes (pie de página)
            </legend>
            <p className="mt-1 text-xs text-[var(--tpd-text-muted)]">
              Canales opcionales que se muestran automáticamente en el pie de
              página cuando tienen valor.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cfg-whatsapp"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  WhatsApp comercial
                </label>
                <input
                  id="cfg-whatsapp"
                  name="whatsapp"
                  type="text"
                  maxLength={80}
                  value={form.whatsapp}
                  onChange={(e) => updateField("whatsapp", e.target.value)}
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldErrors.whatsapp)}
                  placeholder="+54 9 11 5555-0199 o https://wa.me/..."
                  className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                />
                {fieldErrors.whatsapp?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.whatsapp[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-instagram"
                  className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
                >
                  Instagram
                </label>
                <input
                  id="cfg-instagram"
                  name="instagram"
                  type="text"
                  maxLength={200}
                  value={form.instagram}
                  onChange={(e) => updateField("instagram", e.target.value)}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldErrors.instagram)}
                  placeholder="@zonasportpro o https://instagram.com/..."
                  className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
                />
                {fieldErrors.instagram?.[0] ? (
                  <p className={`mt-1 text-xs ${errorInlineClass}`}>
                    {fieldErrors.instagram[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="cfg-support-email"
                className="mb-1.5 block text-xs font-medium text-[var(--tpd-text)]"
              >
                Correo de soporte
              </label>
              <input
                id="cfg-support-email"
                name="supportEmail"
                type="email"
                maxLength={120}
                value={form.supportEmail}
                onChange={(e) => updateField("supportEmail", e.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(fieldErrors.supportEmail)}
                placeholder="soporte@mitienda.com"
                className="min-h-[44px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-3.5 py-2.5 text-sm text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)]"
              />
              {fieldErrors.supportEmail?.[0] ? (
                <p className={`mt-1 text-xs ${errorInlineClass}`}>
                  {fieldErrors.supportEmail[0]}
                </p>
              ) : null}
            </div>
          </fieldset>

          {/* Form Footer Actions */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={isSaving || isResetting}
              onClick={handleResetTemplate}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[var(--tpd-border-strong)] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--tpd-text)] transition-colors hover:bg-[var(--tpd-tile)] disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>
                {isResetting
                  ? "Restaurando..."
                  : "Restaurar valores del template"}
              </span>
            </button>

            <button
              type="submit"
              disabled={isSaving || isResetting}
              className="btn-nike inline-flex min-h-[46px] items-center justify-center gap-2 px-7 py-2.5 text-sm"
            >
              <span>
                {isSaving ? "Guardando..." : "Guardar configuración"}
              </span>
            </button>
          </div>
        </form>

        {/* Right Column: Interactive Sticky Live Storefront Preview */}
        <aside
          aria-label="Vista previa en vivo"
          className="space-y-4 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="overflow-hidden rounded-2xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--tpd-border)] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--tpd-text)]">
                <Eye
                  className="h-3.5 w-3.5 text-[var(--tpd-text-muted)]"
                  aria-hidden="true"
                />
                <span>Vista previa interactiva</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--tpd-text-muted)]">
                {liveTokens.isLight ? (
                  <Sun className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Moon className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {liveTokens.isLight ? "Claro" : "Oscuro"} · {liveTokens.bg}
                </span>
              </span>
            </div>

            {/* Simulated Storefront Frame */}
            <div
              style={{
                backgroundColor: liveTokens.bg,
                color: liveTokens.text,
                forcedColorAdjust: "none",
              }}
            >
              {/* Miniature Top Utility & Announcement Bar */}
              <div
                className="flex items-center justify-between px-4 py-1.5 text-[10px]"
                style={{
                  backgroundColor: liveTokens.topBarBg,
                  color: liveTokens.topBarFg,
                  borderBottom: `1px solid ${liveTokens.border}`,
                }}
              >
                <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: liveTokens.secondary }}
                  />
                  <span className="truncate">
                    {previewStoreName} · Envío gratis +$100 USD
                  </span>
                </span>
                <span
                  className="shrink-0"
                  style={{ color: liveTokens.topBarMuted }}
                >
                  Tienda | Cuenta
                </span>
              </div>

              {/* Miniature Main Header */}
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{
                  backgroundColor: liveTokens.headerBg,
                  borderBottom: `1px solid ${liveTokens.border}`,
                  color: liveTokens.text,
                }}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {form.logoUrl.trim() ? (
                    <img
                      src={form.logoUrl}
                      alt={previewStoreName}
                      className="h-5 w-auto max-w-[96px] object-contain"
                    />
                  ) : (
                    <BrandEmblem className="h-4 w-6 shrink-0" />
                  )}
                  <span className="truncate font-display text-base font-extrabold uppercase tracking-[0.12em]">
                    {previewShortName}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className="hidden text-[11px] font-medium sm:inline"
                    style={{ color: liveTokens.textMuted }}
                  >
                    {previewTagline}
                  </span>
                  <div
                    className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: liveTokens.surface,
                      border: `1px solid ${liveTokens.border}`,
                      color: liveTokens.text,
                    }}
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span
                      className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none"
                      style={{
                        backgroundColor: liveTokens.accent,
                        color: liveTokens.accentFg,
                      }}
                    >
                      2
                    </span>
                  </div>
                </div>
              </div>

              {/* Miniature Hero CTA Preview */}
              <div className="relative flex min-h-[235px] items-end overflow-hidden bg-[#080808] p-4">
                <img
                  src={previewHeroImage}
                  alt="Vista previa de portada"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent"
                />

                <div className="relative z-10 max-w-sm">
                  <div className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: liveTokens.secondary }}
                    />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-200">
                      {previewHeroEyebrow}
                    </p>
                  </div>
                  <p className="mt-1 font-display text-2xl font-extrabold uppercase leading-[0.94] tracking-[-0.01em] text-white">
                    {previewHeroTitle}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-neutral-200">
                    {previewHeroSubtitle}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold shadow-sm"
                      style={{
                        backgroundColor: liveTokens.accent,
                        color: liveTokens.accentFg,
                      }}
                    >
                      Explorar catálogo
                    </span>
                    <span className="inline-flex items-center justify-center rounded-full border border-white/35 bg-black/45 px-3 py-1.5 text-[11px] font-medium text-white">
                      Ver marcas
                    </span>
                  </div>
                </div>
              </div>

              {/* Miniature Product Card & Surface Canvas Preview */}
              <div
                className="p-4"
                style={{
                  backgroundColor: liveTokens.bg,
                  borderTop: `1px solid ${liveTokens.border}`,
                }}
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span
                    className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: liveTokens.secondaryText }}
                  >
                    Vista previa de tarjeta y tallas
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: liveTokens.secondary,
                      color: liveTokens.secondaryFg,
                    }}
                  >
                    Nuevo Drop
                  </span>
                </div>

                <div
                  className="flex items-center gap-3.5 rounded-xl p-3"
                  style={{
                    backgroundColor: liveTokens.surface,
                    border: `1px solid ${liveTokens.border}`,
                  }}
                >
                  <div
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-lg"
                    style={{ backgroundColor: liveTokens.tile }}
                  >
                    <img
                      src="/images/products/carbon-running-sneakers.jpg"
                      alt="Producto de muestra"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: liveTokens.secondaryText }}
                    >
                      ON CLOUD
                    </p>
                    <p
                      className="truncate text-xs font-semibold"
                      style={{ color: liveTokens.text }}
                    >
                      Cloudboom Carbon Stride
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span
                        className="text-xs font-bold tabular-nums"
                        style={{ color: liveTokens.text }}
                      >
                        $215.00
                      </span>

                      <div className="flex items-center gap-1">
                        <span
                          className="inline-flex h-5 items-center rounded px-1.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: liveTokens.input,
                            border: `1px solid ${liveTokens.border}`,
                            color: liveTokens.textMuted,
                          }}
                        >
                          S
                        </span>
                        <span
                          className="inline-flex h-5 items-center rounded px-1.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: liveTokens.accent,
                            color: liveTokens.accentFg,
                          }}
                        >
                          M
                        </span>
                        <span
                          className="inline-flex h-5 items-center rounded px-1.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: liveTokens.input,
                            border: `1px solid ${liveTokens.border}`,
                            color: liveTokens.textMuted,
                          }}
                        >
                          L
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Miniature Free Shipping Progress Bar Preview */}
              <div
                className="px-4 py-3"
                style={{
                  backgroundColor: liveTokens.surface,
                  borderTop: `1px solid ${liveTokens.border}`,
                }}
              >
                <div
                  className="flex items-center justify-between text-[11px]"
                  style={{ color: liveTokens.textMuted }}
                >
                  <span>Progreso envío gratis (Color secundario)</span>
                  <span className="font-mono">75%</span>
                </div>
                <div
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: liveTokens.tile }}
                >
                  <div
                    className="h-full w-3/4 rounded-full transition-colors"
                    style={{ backgroundColor: liveTokens.secondary }}
                  />
                </div>
              </div>

              {/* Miniature Footer Preview */}
              <div
                className="px-4 py-3.5 text-xs"
                style={{
                  backgroundColor: liveTokens.surface,
                  borderTop: `1px solid ${liveTokens.border}`,
                  color: liveTokens.textMuted,
                }}
              >
                <p
                  className="font-semibold"
                  style={{ color: liveTokens.text }}
                >
                  {previewStoreName}
                </p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed">
                  {previewFooterDesc}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px]">
                  {form.whatsapp.trim() ? (
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" aria-hidden="true" />
                      <span>{form.whatsapp.trim()}</span>
                    </span>
                  ) : null}
                  {form.supportEmail.trim() ? (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" aria-hidden="true" />
                      <span>{form.supportEmail.trim()}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Computed Token & Palette Readout */}
            <div className="grid grid-cols-3 divide-x divide-[var(--tpd-border)] border-t border-[var(--tpd-border)] bg-[var(--tpd-tile)] text-center text-[11px]">
              <div className="px-3 py-2.5">
                <p className="text-[var(--tpd-text-muted)]">Paleta activa</p>
                <div className="mt-1 flex items-center justify-center gap-1">
                  {[
                    liveTokens.bg,
                    liveTokens.surface,
                    liveTokens.accent,
                    liveTokens.secondary,
                    liveTokens.topBarBg,
                  ].map((hex, idx) => (
                    <span
                      key={`summary-dot-${idx}`}
                      className="h-3.5 w-3.5 rounded-full border border-neutral-500/40"
                      style={{
                        backgroundColor: hex,
                        forcedColorAdjust: "none",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-[var(--tpd-text-muted)]">Primario / Texto</p>
                <p className="mt-0.5 font-mono font-semibold text-[var(--tpd-text)]">
                  {liveTokens.accent}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-[var(--tpd-text-muted)]">Contraste CTA</p>
                <p
                  className={`mt-0.5 font-mono font-semibold ${
                    isPrimaryContrastValid
                      ? successIconClass
                      : errorInlineClass
                  }`}
                >
                  {isAccentHexValid && isBgHexValid
                    ? `${primaryContrast.toFixed(2)}:1`
                    : "Inválido"}
                </p>
              </div>
            </div>
          </div>

          {!isPrimaryContrastValid ||
          !isBgLuminanceValid ||
          !isSurfaceLuminanceValid ? (
            <div
              className={`rounded-xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-xs ${errorTextClass}`}
            >
              {!isBgLuminanceValid || !isSurfaceLuminanceValid
                ? form.themeMode === "oscuro"
                  ? DARK_MODE_LUMINANCE_ERROR
                  : LIGHT_MODE_LUMINANCE_ERROR
                : PRIMARY_CONTRAST_ERROR}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
