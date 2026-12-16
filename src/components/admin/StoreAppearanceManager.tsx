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
  CheckCircle2,
  Eye,
  ImageIcon,
  Lock,
  Mail,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Upload,
} from "lucide-react";
import { BrandEmblem } from "@/components/layout/Navbar";
import {
  ACCENT_PRESETS,
  DARK_BASE_HEX,
  getContrastWithDarkBase,
  MIN_DARK_CONTRAST,
  parseHexRgb,
  resolveAccentTokens,
} from "@/modules/settings/accents";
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

function toFormValues(config: MappedStoreConfig): StoreConfigValues {
  return {
    storeName: config.storeName,
    shortName: config.shortName,
    tagline: config.tagline,
    footerDescription: config.footerDescription,
    logoUrl: config.logoUrl,
    accentColor: config.accentColor,
    heroEyebrow: config.heroEyebrow,
    heroTitle: config.heroTitle,
    heroSubtitle: config.heroSubtitle,
    heroImageUrl: config.heroImageUrl,
    whatsapp: config.whatsapp,
    instagram: config.instagram,
    supportEmail: config.supportEmail,
  };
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

  const trimmedHex = form.accentColor.trim();
  const isHexFormatValid = parseHexRgb(trimmedHex) !== null;
  const currentContrast = isHexFormatValid
    ? getContrastWithDarkBase(trimmedHex)
    : 0;
  const isContrastPassing =
    isHexFormatValid && currentContrast >= MIN_DARK_CONTRAST;
  const previewTokens = resolveAccentTokens(
    isContrastPassing ? trimmedHex : initialConfig.accentColor
  );
  const liveSwatchTokens = resolveAccentTokens(
    isHexFormatValid ? trimmedHex : "#FFFFFF"
  );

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

    if (!isHexFormatValid || !isContrastPassing) {
      setFieldErrors((prev) => ({
        ...prev,
        accentColor: [
          !isHexFormatValid
            ? "Ingresa un color hexadecimal válido en formato #RRGGBB."
            : "El color elegido es demasiado oscuro para la base negra (contraste mínimo 4.5:1). Elige un tono más luminoso o uno de los presets.",
        ],
      }));
      setFeedback({
        type: "error",
        message:
          "Revisa el color de acento: debe cumplir un contraste mínimo de 4.5:1 sobre #080808.",
      });
      accentHexInputRef.current?.focus();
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
          "Configuración guardada y aplicada en toda la tienda en tiempo real.",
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
          "Valores originales del template Tu Punto Deportivo restaurados.",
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

  return (
    <div className="space-y-6">
      {/* Architectural Guardrail Callout */}
      <div className="rounded-2xl border border-white/[0.1] bg-[#111111] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-[#181818] text-white">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-white">
                Base oscura bloqueada (#080808 / #111111) — garantiza contraste
                y estética editorial en cualquier cliente.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                La arquitectura visual Nike Editorial Oscuro, las grillas, la
                tipografía y la moneda en USD permanecen protegidas. Personaliza
                libremente la identidad comercial, logotipo, acento validado por
                WCAG y campaña principal.
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/[0.1] bg-[#080808] px-3 py-1.5 text-xs font-medium text-neutral-300 sm:self-center">
            <Sparkles className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
            <span>White-Label Ready</span>
          </span>
        </div>
      </div>

      {/* Live Accessible Status Banner */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {feedback ? (
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              feedback.type === "success"
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/35 bg-rose-500/10 text-rose-200"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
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
          aria-label="Configuración de apariencia y marca"
          className="space-y-6 lg:col-span-7"
          noValidate
        >
          {/* Section 1: Identidad de marca */}
          <fieldset className="rounded-2xl border border-white/[0.08] bg-[#111111] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-white">
              1. Identidad de marca
            </legend>
            <p className="mt-1 text-xs text-neutral-400">
              Define cómo aparece el nombre de la tienda en cabecera, metadatos
              SEO, panel administrativo y pie de página.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cfg-store-name"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
                  placeholder="Ej. Zona Sport Pro"
                />
                {fieldErrors.storeName?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.storeName[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-short-name"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 font-display text-base font-bold uppercase tracking-[0.08em] text-white placeholder:text-neutral-500 focus:border-white"
                  placeholder="Ej. ZONA SPORT"
                />
                {fieldErrors.shortName?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.shortName[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="cfg-tagline"
                className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
                placeholder="Ej. Multimarca Oficial"
              />
              {fieldErrors.tagline?.[0] ? (
                <p className="mt-1 text-xs text-rose-400">
                  {fieldErrors.tagline[0]}
                </p>
              ) : null}
            </div>

            <div className="mt-4">
              <label
                htmlFor="cfg-footer-description"
                className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                className="w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
                placeholder="Resumen editorial de la propuesta comercial de la tienda..."
              />
              {fieldErrors.footerDescription?.[0] ? (
                <p className="mt-1 text-xs text-rose-400">
                  {fieldErrors.footerDescription[0]}
                </p>
              ) : null}
            </div>

            {/* Logo upload + URL + Geometric Emblem Fallback */}
            <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#141414] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="cfg-logo-url"
                    className="block text-xs font-medium text-white"
                  >
                    Logotipo de cabecera (opcional)
                  </label>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    PNG, JPG, WEBP o SVG seguro (máx. 2 MB). Si está vacío se
                    usa el isotipo geométrico original.
                  </p>
                </div>

                <div className="flex h-11 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#080808] px-3.5">
                  {form.logoUrl.trim() ? (
                    <img
                      src={form.logoUrl}
                      alt="Vista previa del logo"
                      className="h-6 w-auto max-w-[110px] object-contain"
                    />
                  ) : (
                    <BrandEmblem className="h-5 w-8 text-white" />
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
                  className="min-h-[42px] flex-1 rounded-xl border border-white/[0.12] bg-[#181818] px-3.5 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-white"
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
                  className="btn-nike-outline inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 px-4 py-2 text-xs"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploadingTarget === "logo" ? "Subiendo..." : "Subir logo"}
                  </span>
                </button>
              </div>

              {fieldErrors.logoUrl?.[0] ? (
                <p className="mt-1.5 text-xs text-rose-400">
                  {fieldErrors.logoUrl[0]}
                </p>
              ) : null}

              {form.logoUrl.trim() ? (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => updateField("logoUrl", "")}
                    className="text-xs font-medium text-neutral-300 underline underline-offset-4 transition-colors hover:text-white"
                  >
                    Usar isotipo geométrico original
                  </button>
                </div>
              ) : null}
            </div>
          </fieldset>

          {/* Section 2: Color de acento */}
          <fieldset className="rounded-2xl border border-white/[0.08] bg-[#111111] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-white">
              2. Color de acento (botones CTA, badges y barra de envío)
            </legend>
            <p className="mt-1 text-xs text-neutral-400">
              Se inyecta vía SSR como{" "}
              <code className="font-mono text-neutral-300">--brand-accent</code>{" "}
              y calcula automáticamente el texto de mayor contraste. Exigimos
              contraste WCAG AA ≥ 4.5:1 contra{" "}
              <code className="font-mono text-neutral-300">#080808</code>.
            </p>

            {/* 6 Curated Presets */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {ACCENT_PRESETS.map((preset) => {
                const isSelected =
                  trimmedHex.toUpperCase() === preset.hex.toUpperCase();
                const ratio = getContrastWithDarkBase(preset.hex);

                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateField("accentColor", preset.hex)}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-white bg-[#1C1C1C]"
                        : "border-white/[0.08] bg-[#161616] hover:border-white/30"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-7 w-7 shrink-0 rounded-full border border-white/20 shadow-inner"
                      style={{
                        backgroundColor: preset.hex,
                        forcedColorAdjust: "none",
                      }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium text-white">
                        {preset.name}
                      </span>
                      <span className="block font-mono text-[11px] text-neutral-400">
                        {preset.hex} · {ratio.toFixed(1)}:1
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom Hex + Native Color Picker + Real-Time WCAG Readout */}
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#141414] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <label htmlFor="cfg-accent-picker" className="sr-only">
                  Selector visual de color de acento
                </label>
                <input
                  id="cfg-accent-picker"
                  type="color"
                  value={isHexFormatValid ? trimmedHex : "#FFFFFF"}
                  onChange={(e) =>
                    updateField("accentColor", e.target.value.toUpperCase())
                  }
                  className="h-11 w-12 cursor-pointer rounded-lg border border-white/20 bg-[#080808] p-1"
                />

                <div>
                  <label
                    htmlFor="cfg-accent-hex"
                    className="mb-1 block text-xs font-medium text-neutral-300"
                  >
                    Código hexadecimal personalizado
                  </label>
                  <input
                    ref={accentHexInputRef}
                    id="cfg-accent-hex"
                    name="accentColor"
                    type="text"
                    maxLength={7}
                    value={form.accentColor}
                    onChange={(e) => updateField("accentColor", e.target.value)}
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-invalid={!isContrastPassing}
                    aria-describedby="accent-contrast-readout"
                    placeholder="#FFFFFF"
                    className="min-h-[40px] w-36 rounded-lg border border-white/[0.14] bg-[#181818] px-3 py-1.5 font-mono text-sm uppercase text-white focus:border-white"
                  />
                </div>
              </div>

              <div
                id="accent-contrast-readout"
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  isContrastPassing
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                }`}
              >
                {isContrastPassing ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>
                      Contraste {currentContrast.toFixed(2)}:1 sobre{" "}
                      {DARK_BASE_HEX} · Aprobado
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle
                      className="h-4 w-4 shrink-0 text-rose-400"
                      aria-hidden="true"
                    />
                    <span>
                      {isHexFormatValid
                        ? `Contraste ${currentContrast.toFixed(
                            2
                          )}:1 · Contraste insuficiente (< 4.5:1)`
                        : "Contraste insuficiente (< 4.5:1) · Usa #RRGGBB"}
                    </span>
                  </>
                )}
              </div>
            </div>

            {fieldErrors.accentColor?.[0] ? (
              <p className="mt-2 text-xs text-rose-400">
                {fieldErrors.accentColor[0]}
              </p>
            ) : null}
          </fieldset>

          {/* Section 3: Portada principal (Hero) */}
          <fieldset className="rounded-2xl border border-white/[0.08] bg-[#111111] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-white">
              3. Portada principal (Hero)
            </legend>
            <p className="mt-1 text-xs text-neutral-400">
              Titulares y fotografía a pantalla completa en la página de inicio.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="cfg-hero-eyebrow"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-white placeholder:text-neutral-500 focus:border-white"
                />
                {fieldErrors.heroEyebrow?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.heroEyebrow[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-hero-title"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 font-display text-lg font-bold uppercase tracking-wide text-white placeholder:text-neutral-500 focus:border-white"
                />
                {fieldErrors.heroTitle?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.heroTitle[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-hero-subtitle"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
                />
                {fieldErrors.heroSubtitle?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.heroSubtitle[0]}
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4">
                <label
                  htmlFor="cfg-hero-image-url"
                  className="mb-1 block text-xs font-medium text-white"
                >
                  Imagen de portada <span aria-hidden="true">*</span>
                </label>
                <p className="mb-3 text-xs text-neutral-400">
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
                    className="min-h-[42px] flex-1 rounded-xl border border-white/[0.12] bg-[#181818] px-3.5 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-white"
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
                    className="btn-nike-outline inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 px-4 py-2 text-xs"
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
                  <p className="mt-1.5 text-xs text-rose-400">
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
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                          active
                            ? "border-white bg-white text-[#080808]"
                            : "border-white/[0.12] bg-[#181818] text-neutral-300 hover:border-white/35 hover:text-white"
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
          <fieldset className="rounded-2xl border border-white/[0.08] bg-[#111111] p-6">
            <legend className="px-1 text-base font-semibold tracking-tight text-white">
              4. Contacto y redes (pie de página)
            </legend>
            <p className="mt-1 text-xs text-neutral-400">
              Canales opcionales que se muestran automáticamente en el pie de
              página cuando tienen valor.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cfg-whatsapp"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
                />
                {fieldErrors.whatsapp?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.whatsapp[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="cfg-instagram"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
                />
                {fieldErrors.instagram?.[0] ? (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.instagram[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="cfg-support-email"
                className="mb-1.5 block text-xs font-medium text-neutral-300"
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
                className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#161616] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-white"
              />
              {fieldErrors.supportEmail?.[0] ? (
                <p className="mt-1 text-xs text-rose-400">
                  {fieldErrors.supportEmail[0]}
                </p>
              ) : null}
            </div>
          </fieldset>

          {/* Form Footer Actions */}
          <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={isSaving || isResetting}
              onClick={handleResetTemplate}
              className="btn-nike-outline inline-flex min-h-[46px] items-center justify-center gap-2 px-5 py-2.5 text-sm"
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

        {/* Right Column: Sticky Live Storefront Preview */}
        <aside
          aria-label="Vista previa en vivo"
          className="space-y-4 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111111] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-white">
                <Eye
                  className="h-3.5 w-3.5 text-neutral-400"
                  aria-hidden="true"
                />
                <span>Vista previa en vivo</span>
              </div>
              <span className="rounded-full border border-white/[0.1] bg-[#080808] px-2.5 py-0.5 font-mono text-[11px] text-neutral-300">
                Base #080808 · USD
              </span>
            </div>

            {/* Simulated Storefront Frame */}
            <div className="bg-[#080808]">
              {/* Miniature Top Utility Bar */}
              <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#111111] px-4 py-1.5 text-[10px] text-neutral-400">
                <span className="truncate">
                  {previewStoreName} · {previewTagline}
                </span>
                <span className="shrink-0 text-neutral-300">Tienda | Cuenta</span>
              </div>

              {/* Miniature Main Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#080808] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  {form.logoUrl.trim() ? (
                    <img
                      src={form.logoUrl}
                      alt={previewStoreName}
                      className="h-5 w-auto max-w-[96px] object-contain"
                    />
                  ) : (
                    <BrandEmblem className="h-4 w-6 shrink-0 text-white" />
                  )}
                  <span className="truncate font-display text-base font-extrabold uppercase tracking-[0.12em] text-white">
                    {previewShortName}
                  </span>
                </div>

                <div className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span
                    className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none"
                    style={{
                      backgroundColor: liveSwatchTokens.accent,
                      color: liveSwatchTokens.accentFg,
                      forcedColorAdjust: "none",
                    }}
                  >
                    2
                  </span>
                </div>
              </div>

              {/* Miniature Hero Section */}
              <div className="relative flex min-h-[270px] items-end overflow-hidden bg-[#080808] p-5">
                <img
                  src={previewHeroImage}
                  alt="Vista previa de portada"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-[#080808]/20"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#080808]/90 via-[#080808]/45 to-transparent"
                />

                <div className="relative z-10 max-w-sm">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-300">
                    {previewHeroEyebrow}
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold uppercase leading-[0.92] tracking-[-0.01em] text-white">
                    {previewHeroTitle}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-200">
                    {previewHeroSubtitle}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: liveSwatchTokens.accent,
                        color: liveSwatchTokens.accentFg,
                        forcedColorAdjust: "none",
                      }}
                    >
                      Explorar catálogo
                    </span>
                    <span className="inline-flex items-center justify-center rounded-full border border-white/30 bg-[#080808]/60 px-3.5 py-2 text-xs font-medium text-white">
                      Ver marcas
                    </span>
                  </div>
                </div>
              </div>

              {/* Miniature Free Shipping Progress Bar Preview */}
              <div className="border-t border-white/[0.08] bg-[#111111] px-5 py-3">
                <div className="flex items-center justify-between text-[11px] text-neutral-300">
                  <span>Barra de progreso envío gratis (Bolsa)</span>
                  <span className="font-mono text-neutral-400">75%</span>
                </div>
                <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full w-3/4 rounded-full transition-colors"
                    style={{
                      backgroundColor: liveSwatchTokens.accent,
                      forcedColorAdjust: "none",
                    }}
                  />
                </div>
              </div>

              {/* Miniature Footer Preview */}
              <div className="border-t border-white/[0.08] bg-[#111111] px-5 py-4 text-xs text-neutral-400">
                <p className="font-medium text-white">{previewStoreName}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed">
                  {previewFooterDesc}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-neutral-300">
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

                <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[10px] text-neutral-500">
                  © {new Date().getFullYear()} {previewStoreName}. Todos los
                  derechos reservados.
                </p>
              </div>
            </div>

            {/* Computed Token Summary */}
            <div className="grid grid-cols-3 divide-x divide-white/[0.08] border-t border-white/[0.08] bg-[#141414] text-center text-[11px]">
              <div className="px-3 py-2.5">
                <p className="text-neutral-500">--brand-accent</p>
                <p className="mt-0.5 font-mono font-semibold text-white">
                  {liveSwatchTokens.accent}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-neutral-500">--brand-accent-fg</p>
                <p className="mt-0.5 font-mono font-semibold text-white">
                  {liveSwatchTokens.accentFg}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-neutral-500">Contraste #080808</p>
                <p
                  className={`mt-0.5 font-mono font-semibold ${
                    isContrastPassing ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isHexFormatValid
                    ? `${currentContrast.toFixed(2)}:1`
                    : "Inválido"}
                </p>
              </div>
            </div>
          </div>

          {!isContrastPassing ? (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              El acento actual no alcanza 4.5:1 sobre #080808. Al guardar se
              mantendrá activo{" "}
              <strong className="font-mono">{previewTokens.accent}</strong>{" "}
              hasta elegir un color aprobado.
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
