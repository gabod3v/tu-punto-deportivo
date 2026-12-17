"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart, type CartItem } from "@/context/CartContext";
import { formatUSD, STANDARD_SHIPPING_CENTS } from "@/lib/format";

interface ShippingFields {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostal: string;
  shippingCountry: string;
  notes: string;
}

type FieldKey = keyof ShippingFields;

interface AppliedCoupon {
  code: string;
  description?: string;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
}

interface SyncedVariantInfo {
  stock: number;
  priceCents: number;
  active: boolean;
  productName: string;
  productSlug: string;
  imageUrl: string;
  size: string;
}

const INITIAL_FIELDS: ShippingFields = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  shippingAddress: "",
  shippingCity: "",
  shippingPostal: "",
  shippingCountry: "",
  notes: "",
};

const FIELD_ORDER: FieldKey[] = [
  "customerName",
  "customerEmail",
  "customerPhone",
  "shippingAddress",
  "shippingCity",
  "shippingPostal",
  "shippingCountry",
  "notes",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(key: FieldKey, value: string): string | null {
  const trimmed = value.trim();
  switch (key) {
    case "customerName":
      if (trimmed.length < 2) {
        return "Ingresa el nombre completo de quien recibe el pedido.";
      }
      if (trimmed.length > 100) {
        return "El nombre no puede superar los 100 caracteres.";
      }
      return null;
    case "customerEmail":
      if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
        return "Ingresa un correo electrónico válido.";
      }
      return null;
    case "customerPhone":
      if (trimmed.length < 7) {
        return "Ingresa un teléfono de contacto válido (mínimo 7 dígitos).";
      }
      if (trimmed.length > 30) {
        return "El teléfono es demasiado largo.";
      }
      return null;
    case "shippingAddress":
      if (trimmed.length < 5) {
        return "Ingresa la dirección completa de envío.";
      }
      if (trimmed.length > 300) {
        return "La dirección es demasiado larga.";
      }
      return null;
    case "shippingCity":
      if (trimmed.length < 2) {
        return "Ingresa la ciudad de destino.";
      }
      if (trimmed.length > 80) {
        return "El nombre de la ciudad es demasiado largo.";
      }
      return null;
    case "shippingPostal":
      if (trimmed.length > 20) {
        return "El código postal no puede superar los 20 caracteres.";
      }
      return null;
    case "shippingCountry":
      if (trimmed.length < 2) {
        return "Ingresa el país de destino.";
      }
      if (trimmed.length > 80) {
        return "El nombre del país es demasiado largo.";
      }
      return null;
    case "notes":
      if (trimmed.length > 400) {
        return "Las notas no pueden superar los 400 caracteres.";
      }
      return null;
    default:
      return null;
  }
}

export function CheckoutClient() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    items,
    hydrated,
    itemCount,
    subtotalCents,
    addItem,
    removeItem,
    clearCart,
    showToast,
  } = useCart();

  const [fields, setFields] = useState<ShippingFields>(INITIAL_FIELDS);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>(
    {}
  );
  const [dirty, setDirty] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null
  );
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [redirectingToOrder, setRedirectingToOrder] = useState(false);

  const inputRefs = useRef<
    Partial<Record<FieldKey, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});
  const alertRef = useRef<HTMLDivElement | null>(null);

  // Pre-fill authenticated user name and email without overwriting manual edits
  useEffect(() => {
    if (!user) return;
    setFields((prev) => ({
      ...prev,
      customerName:
        !dirty.customerName && !prev.customerName ? user.name : prev.customerName,
      customerEmail:
        !dirty.customerEmail && !prev.customerEmail
          ? user.email
          : prev.customerEmail,
    }));
  }, [user, dirty.customerName, dirty.customerEmail]);

  const validateCouponCode = useCallback(
    async (rawCode: string, currentSubtotal: number) => {
      const trimmed = rawCode.trim();
      if (!trimmed) {
        setCouponError("Ingresa un código de cupón.");
        setAppliedCoupon(null);
        return;
      }

      setCouponLoading(true);
      setCouponError(null);

      try {
        const response = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: trimmed,
            subtotalCents: currentSubtotal,
          }),
        });

        const data = (await response.json()) as {
          valid?: boolean;
          code?: string;
          description?: string;
          discountCents?: number;
          shippingCents?: number;
          totalCents?: number;
          error?: string;
        };

        if (!response.ok || !data.valid) {
          setAppliedCoupon(null);
          setCouponError(
            data.error || "El cupón ingresado no es válido para este pedido."
          );
          return;
        }

        setAppliedCoupon({
          code: data.code ?? trimmed.toUpperCase(),
          description: data.description,
          discountCents: data.discountCents ?? 0,
          shippingCents: data.shippingCents ?? STANDARD_SHIPPING_CENTS,
          totalCents:
            data.totalCents ??
            Math.max(
              0,
              currentSubtotal -
                (data.discountCents ?? 0) +
                (data.shippingCents ?? STANDARD_SHIPPING_CENTS)
            ),
        });
        setCouponInput(data.code ?? trimmed.toUpperCase());
        setCouponError(null);
      } catch {
        setCouponError(
          "No pudimos validar el cupón en este momento. Intenta nuevamente."
        );
      } finally {
        setCouponLoading(false);
      }
    },
    []
  );

  // Re-validate applied coupon whenever subtotal changes
  const appliedCouponCode = appliedCoupon?.code ?? null;
  useEffect(() => {
    if (!appliedCouponCode || subtotalCents <= 0) return;
    void validateCouponCode(appliedCouponCode, subtotalCents);
  }, [appliedCouponCode, subtotalCents, validateCouponCode]);

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

  // Refresh cart stock from server after a 409 stock conflict
  const refreshCartStock = useCallback(
    async (currentItems: CartItem[]) => {
      if (currentItems.length === 0) return;
      try {
        const response = await fetch("/api/cart/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantIds: currentItems.map((i) => i.variantId),
          }),
        });
        if (!response.ok) return;

        const data = (await response.json()) as {
          variants?: Record<string, SyncedVariantInfo>;
        };
        const variantMap = data.variants ?? {};

        for (const item of currentItems) {
          const live = variantMap[item.variantId];
          if (!live || !live.active || live.stock <= 0) {
            removeItem(item.variantId);
          } else if (
            live.stock !== item.maxStock ||
            item.quantity > live.stock ||
            live.priceCents !== item.priceCents
          ) {
            const clampedQty = Math.min(item.quantity, live.stock);
            removeItem(item.variantId);
            addItem({
              ...item,
              productName: live.productName || item.productName,
              productSlug: live.productSlug || item.productSlug,
              imageUrl: live.imageUrl || item.imageUrl,
              size: live.size || item.size,
              priceCents: live.priceCents,
              maxStock: live.stock,
              quantity: clampedQty,
            });
          }
        }

        showToast(
          "Actualizamos el stock disponible de tu bolsa.",
          "warning"
        );
      } catch {
        // Ignore network errors on fallback sync
      }
    },
    [addItem, removeItem, showToast]
  );

  const handleFieldChange = (key: FieldKey, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setDirty((prev) => ({ ...prev, [key]: true }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleFieldBlur = (key: FieldKey) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    const error = validateField(key, fields[key]);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (error) {
        next[key] = error;
      } else {
        delete next[key];
      }
      return next;
    });
  };

  const baseShippingCents = subtotalCents > 0 ? STANDARD_SHIPPING_CENTS : 0;
  const discountCents = appliedCoupon?.discountCents ?? 0;
  const shippingCents = appliedCoupon
    ? appliedCoupon.shippingCents
    : baseShippingCents;
  const finalTotalCents = appliedCoupon
    ? appliedCoupon.totalCents
    : subtotalCents + baseShippingCents;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || items.length === 0) return;

    // Validate all fields on submit
    const nextErrors: Partial<Record<FieldKey, string>> = {};
    const allTouched: Partial<Record<FieldKey, boolean>> = {};
    let firstInvalidKey: FieldKey | null = null;

    for (const key of FIELD_ORDER) {
      allTouched[key] = true;
      const err = validateField(key, fields[key]);
      if (err) {
        nextErrors[key] = err;
        if (!firstInvalidKey) firstInvalidKey = key;
      }
    }

    setTouched(allTouched);
    setFieldErrors(nextErrors);

    if (firstInvalidKey) {
      inputRefs.current[firstInvalidKey]?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fields.customerName.trim(),
          customerEmail: fields.customerEmail.trim(),
          customerPhone: fields.customerPhone.trim(),
          shippingAddress: fields.shippingAddress.trim(),
          shippingCity: fields.shippingCity.trim(),
          shippingPostal: fields.shippingPostal.trim(),
          shippingCountry: fields.shippingCountry.trim(),
          notes: fields.notes.trim(),
          couponCode: appliedCoupon?.code ?? "",
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        order?: { orderNumber: string };
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (response.status === 409) {
        setSubmitError(
          data.error ||
            "El stock de uno o más artículos cambió mientras completabas el checkout. Revisa tu bolsa actualizada."
        );
        await refreshCartStock(items);
        alertRef.current?.focus();
        setSubmitting(false);
        return;
      }

      if (!response.ok || !data.order) {
        if (data.fieldErrors) {
          const mappedErrors: Partial<Record<FieldKey, string>> = {};
          let firstServerField: FieldKey | null = null;
          for (const key of FIELD_ORDER) {
            const messages = data.fieldErrors[key];
            if (messages && messages[0]) {
              mappedErrors[key] = messages[0];
              if (!firstServerField) firstServerField = key;
            }
          }
          if (Object.keys(mappedErrors).length > 0) {
            setFieldErrors((prev) => ({ ...prev, ...mappedErrors }));
            if (firstServerField) {
              inputRefs.current[firstServerField]?.focus();
            }
          }
        }
        setSubmitError(
          data.error ||
            "No pudimos procesar tu pedido. Verifica los datos e intenta nuevamente."
        );
        setSubmitting(false);
        return;
      }

      setRedirectingToOrder(true);
      clearCart();
      router.push(`/pedido/${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setSubmitError(
        "Error de conexión al confirmar tu pedido. Intenta nuevamente."
      );
      setSubmitting(false);
    }
  };

  if (!hydrated || redirectingToOrder) {
    return (
      <div className="min-h-screen bg-[var(--tpd-bg)]">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-6 py-20 text-center">
            <Loader2
              className="h-7 w-7 animate-spin text-[var(--tpd-text)]"
              aria-hidden="true"
            />
            <p className="mt-4 text-sm text-[var(--tpd-text-muted)]">
              {redirectingToOrder
                ? "Confirmando tu pedido..."
                : "Cargando checkout..."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--tpd-bg)]">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)]">
              <ShoppingBag
                className="h-7 w-7 text-[var(--tpd-text-muted)]"
                aria-hidden="true"
              />
            </div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[var(--tpd-text)]">
              Tu bolsa está vacía
            </h1>
            <p className="mt-2 max-w-md text-sm text-[var(--tpd-text-muted)]">
              Agrega productos técnicos desde nuestra tienda antes de finalizar
              tu compra.
            </p>
            <Link
              href="/tienda"
              className="btn-nike mt-7 inline-flex min-h-[48px] items-center gap-2 px-7 py-3 text-sm"
            >
              Ir a la tienda
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const inputBaseClass = (hasError: boolean) =>
    `min-h-[48px] w-full rounded-[2px] border bg-[var(--tpd-input)] px-4 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
      hasError
        ? "border-rose-500/70 focus:border-rose-400"
        : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
    }`;

  return (
    <div className="min-h-screen bg-[var(--tpd-bg)]">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--tpd-border)] pb-6">
          <div>
            <Link
              href="/carrito"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Volver a la bolsa
            </Link>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--tpd-text)] sm:text-4xl">
              Finalizar compra
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-4 py-2 text-xs font-medium text-[var(--tpd-text-muted)]">
            <Lock
              className="h-3.5 w-3.5 text-[var(--tpd-text-subtle)]"
              aria-hidden="true"
            />
            Reserva atómica de stock al confirmar
          </div>
        </div>

        {/* Global submit / stock conflict alert */}
        {submitError ? (
          <div
            ref={alertRef}
            tabIndex={-1}
            role="alert"
            className="mb-8 flex items-start gap-3 rounded-[2px] border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 focus:outline-none"
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-rose-300">
                No pudimos completar tu pedido
              </p>
              <p className="mt-1 text-rose-200">{submitError}</p>
            </div>
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Shipping Form */}
          <form
            id="checkout-form"
            noValidate
            onSubmit={handleSubmit}
            className="space-y-8 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6 sm:p-8 lg:col-span-7"
          >
            {/* Contact fieldset */}
            <fieldset className="space-y-5">
              <legend className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                1. Datos de contacto
              </legend>

              <div>
                <label
                  htmlFor="checkout-customerName"
                  className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                >
                  Nombre completo <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={(el) => {
                    inputRefs.current.customerName = el;
                  }}
                  id="checkout-customerName"
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fields.customerName}
                  onChange={(e) =>
                    handleFieldChange("customerName", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("customerName")}
                  aria-invalid={Boolean(
                    touched.customerName && fieldErrors.customerName
                  )}
                  aria-describedby={
                    fieldErrors.customerName
                      ? "checkout-customerName-error"
                      : undefined
                  }
                  placeholder="Ej. Valeria Mendoza"
                  className={inputBaseClass(Boolean(fieldErrors.customerName))}
                />
                {fieldErrors.customerName ? (
                  <p
                    id="checkout-customerName-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-rose-300"
                  >
                    {fieldErrors.customerName}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-customerEmail"
                    className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                  >
                    Correo electrónico <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current.customerEmail = el;
                    }}
                    id="checkout-customerEmail"
                    name="customerEmail"
                    type="email"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={fields.customerEmail}
                    onChange={(e) =>
                      handleFieldChange("customerEmail", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("customerEmail")}
                    aria-invalid={Boolean(
                      touched.customerEmail && fieldErrors.customerEmail
                    )}
                    aria-describedby={
                      fieldErrors.customerEmail
                        ? "checkout-customerEmail-error"
                        : undefined
                    }
                    placeholder="nombre@correo.com"
                    className={inputBaseClass(Boolean(fieldErrors.customerEmail))}
                  />
                  {fieldErrors.customerEmail ? (
                    <p
                      id="checkout-customerEmail-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-300"
                    >
                      {fieldErrors.customerEmail}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-customerPhone"
                    className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                  >
                    Teléfono de contacto <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current.customerPhone = el;
                    }}
                    id="checkout-customerPhone"
                    name="customerPhone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={fields.customerPhone}
                    onChange={(e) =>
                      handleFieldChange("customerPhone", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("customerPhone")}
                    aria-invalid={Boolean(
                      touched.customerPhone && fieldErrors.customerPhone
                    )}
                    aria-describedby={
                      fieldErrors.customerPhone
                        ? "checkout-customerPhone-error"
                        : undefined
                    }
                    placeholder="+1 555 234 5678"
                    className={inputBaseClass(Boolean(fieldErrors.customerPhone))}
                  />
                  {fieldErrors.customerPhone ? (
                    <p
                      id="checkout-customerPhone-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-300"
                    >
                      {fieldErrors.customerPhone}
                    </p>
                  ) : null}
                </div>
              </div>
            </fieldset>

            {/* Shipping address fieldset */}
            <fieldset className="space-y-5 border-t border-[var(--tpd-border)] pt-7">
              <legend className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                2. Dirección de envío
              </legend>

              <div>
                <label
                  htmlFor="checkout-shippingAddress"
                  className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                >
                  Dirección exacta <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={(el) => {
                    inputRefs.current.shippingAddress = el;
                  }}
                  id="checkout-shippingAddress"
                  name="shippingAddress"
                  type="text"
                  autoComplete="street-address"
                  required
                  value={fields.shippingAddress}
                  onChange={(e) =>
                    handleFieldChange("shippingAddress", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("shippingAddress")}
                  aria-invalid={Boolean(
                    touched.shippingAddress && fieldErrors.shippingAddress
                  )}
                  aria-describedby={
                    fieldErrors.shippingAddress
                      ? "checkout-shippingAddress-error"
                      : undefined
                  }
                  placeholder="Calle, número, apartamento o referencia"
                  className={inputBaseClass(
                    Boolean(fieldErrors.shippingAddress)
                  )}
                />
                {fieldErrors.shippingAddress ? (
                  <p
                    id="checkout-shippingAddress-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-rose-300"
                  >
                    {fieldErrors.shippingAddress}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-shippingCity"
                    className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                  >
                    Ciudad <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current.shippingCity = el;
                    }}
                    id="checkout-shippingCity"
                    name="shippingCity"
                    type="text"
                    autoComplete="address-level2"
                    required
                    value={fields.shippingCity}
                    onChange={(e) =>
                      handleFieldChange("shippingCity", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("shippingCity")}
                    aria-invalid={Boolean(
                      touched.shippingCity && fieldErrors.shippingCity
                    )}
                    aria-describedby={
                      fieldErrors.shippingCity
                        ? "checkout-shippingCity-error"
                        : undefined
                    }
                    placeholder="Ej. Madrid"
                    className={inputBaseClass(
                      Boolean(fieldErrors.shippingCity)
                    )}
                  />
                  {fieldErrors.shippingCity ? (
                    <p
                      id="checkout-shippingCity-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-300"
                    >
                      {fieldErrors.shippingCity}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-shippingPostal"
                    className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                  >
                    Código postal
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current.shippingPostal = el;
                    }}
                    id="checkout-shippingPostal"
                    name="shippingPostal"
                    type="text"
                    autoComplete="postal-code"
                    value={fields.shippingPostal}
                    onChange={(e) =>
                      handleFieldChange("shippingPostal", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("shippingPostal")}
                    aria-invalid={Boolean(
                      touched.shippingPostal && fieldErrors.shippingPostal
                    )}
                    aria-describedby={
                      fieldErrors.shippingPostal
                        ? "checkout-shippingPostal-error"
                        : undefined
                    }
                    placeholder="28001"
                    className={inputBaseClass(
                      Boolean(fieldErrors.shippingPostal)
                    )}
                  />
                  {fieldErrors.shippingPostal ? (
                    <p
                      id="checkout-shippingPostal-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-300"
                    >
                      {fieldErrors.shippingPostal}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-shippingCountry"
                  className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                >
                  País <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={(el) => {
                    inputRefs.current.shippingCountry = el;
                  }}
                  id="checkout-shippingCountry"
                  name="shippingCountry"
                  type="text"
                  autoComplete="country-name"
                  required
                  value={fields.shippingCountry}
                  onChange={(e) =>
                    handleFieldChange("shippingCountry", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("shippingCountry")}
                  aria-invalid={Boolean(
                    touched.shippingCountry && fieldErrors.shippingCountry
                  )}
                  aria-describedby={
                    fieldErrors.shippingCountry
                      ? "checkout-shippingCountry-error"
                      : undefined
                  }
                  placeholder="Ej. España, México, Colombia, Estados Unidos"
                  className={inputBaseClass(
                    Boolean(fieldErrors.shippingCountry)
                  )}
                />
                {fieldErrors.shippingCountry ? (
                  <p
                    id="checkout-shippingCountry-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-rose-300"
                  >
                    {fieldErrors.shippingCountry}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
                >
                  Instrucciones de entrega (opcional)
                </label>
                <textarea
                  ref={(el) => {
                    inputRefs.current.notes = el;
                  }}
                  id="checkout-notes"
                  name="notes"
                  rows={3}
                  value={fields.notes}
                  onChange={(e) => handleFieldChange("notes", e.target.value)}
                  onBlur={() => handleFieldBlur("notes")}
                  aria-invalid={Boolean(touched.notes && fieldErrors.notes)}
                  aria-describedby={
                    fieldErrors.notes ? "checkout-notes-error" : undefined
                  }
                  placeholder="Horario preferido, portería o indicaciones adicionales..."
                  className={`min-h-[96px] w-full rounded-[2px] border bg-[var(--tpd-input)] px-4 py-3 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
                    fieldErrors.notes
                      ? "border-rose-500/70 focus:border-rose-400"
                      : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
                  }`}
                />
                {fieldErrors.notes ? (
                  <p
                    id="checkout-notes-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-rose-300"
                  >
                    {fieldErrors.notes}
                  </p>
                ) : null}
              </div>
            </fieldset>

            {/* Submit button inside form */}
            <div className="border-t border-[var(--tpd-border)] pt-6">
              <button
                type="submit"
                disabled={submitting}
                className="btn-nike flex min-h-[54px] w-full items-center justify-center gap-2.5 px-6 py-4 text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                    Procesando pedido...
                  </>
                ) : (
                  <>
                    Confirmar pedido · {formatUSD(finalTotalCents)}
                    <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
                  </>
                )}
              </button>
              <p className="mt-3 text-center text-xs text-[var(--tpd-text-subtle)]">
                Al confirmar, validaremos y descontaremos el stock en tiempo
                real.
              </p>
            </div>
          </form>

          {/* Right: Order summary + Coupon widget */}
          <aside className="sticky top-24 space-y-6 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[var(--tpd-border)] pb-4">
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--tpd-text)]">
                Resumen ({itemCount})
              </h2>
              <Link
                href="/carrito"
                className="text-xs font-medium text-[var(--tpd-text-muted)] underline-offset-4 transition-colors hover:text-[var(--tpd-text)] hover:underline"
              >
                Editar bolsa
              </Link>
            </div>

            {/* Item list */}
            <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center gap-3 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-3"
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-[2px] bg-[#0F1115] ring-1 ring-[var(--tpd-border)]">
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--tpd-text)]">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--tpd-text-muted)]">
                      Talla{" "}
                      <span className="font-mono font-semibold text-[var(--tpd-text)]">
                        {item.size}
                      </span>{" "}
                      · Cant. {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold tabular-nums text-[var(--tpd-text)]">
                    {formatUSD(item.priceCents * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Coupon widget */}
            <div className="border-t border-[var(--tpd-border)] pt-5">
              <label
                htmlFor="checkout-coupon"
                className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--tpd-text-muted)]"
              >
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                Cupón de descuento
              </label>

              {appliedCoupon ? (
                <div
                  aria-live="polite"
                  className="flex items-center justify-between gap-3 rounded-[2px] border border-emerald-500/35 bg-emerald-500/10 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-mono">{appliedCoupon.code}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--tpd-text-muted)]">
                      {appliedCoupon.description ||
                        (appliedCoupon.shippingCents === 0
                          ? "Envío gratis aplicado"
                          : `Descuento de ${formatUSD(appliedCoupon.discountCents)}`)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    aria-label={`Quitar cupón ${appliedCoupon.code}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)] transition-colors hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    id="checkout-coupon"
                    name="couponCode"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponError) setCouponError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void validateCouponCode(couponInput, subtotalCents);
                      }
                    }}
                    aria-invalid={Boolean(couponError)}
                    aria-describedby={
                      couponError
                        ? "checkout-coupon-error"
                        : "checkout-coupon-hint"
                    }
                    placeholder="BIENVENIDA10 o ENVIOGRATIS"
                    className={`min-h-[48px] flex-1 rounded-[2px] border bg-[var(--tpd-input)] px-3.5 font-mono text-base uppercase text-[var(--tpd-text)] placeholder:font-sans placeholder:normal-case placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
                      couponError
                        ? "border-rose-500/70 focus:border-rose-400"
                        : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
                    }`}
                  />
                  <button
                    type="button"
                    disabled={couponLoading}
                    onClick={() =>
                      void validateCouponCode(couponInput, subtotalCents)
                    }
                    className="btn-nike inline-flex min-h-[48px] shrink-0 items-center justify-center px-5 text-xs"
                  >
                    {couponLoading ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      "Aplicar"
                    )}
                  </button>
                </div>
              )}

              {couponError ? (
                <p
                  id="checkout-coupon-error"
                  role="alert"
                  className="mt-2 text-xs font-medium text-rose-300"
                >
                  {couponError}
                </p>
              ) : !appliedCoupon ? (
                <p
                  id="checkout-coupon-hint"
                  className="mt-2 text-xs text-[var(--tpd-text-subtle)]"
                >
                  Disponibles:{" "}
                  <code
                    className="font-mono font-semibold"
                    style={{ color: "var(--brand-secondary-text)" }}
                  >
                    BIENVENIDA10
                  </code>{" "}
                  (10% OFF) ·{" "}
                  <code
                    className="font-mono font-semibold"
                    style={{ color: "var(--brand-secondary-text)" }}
                  >
                    ENVIOGRATIS
                  </code>{" "}
                  (&gt; $100 USD).
                </p>
              ) : null}
            </div>

            {/* Totals breakdown */}
            <dl className="space-y-3 border-t border-[var(--tpd-border)] pt-5 text-sm">
              <div className="flex items-center justify-between text-[var(--tpd-text-muted)]">
                <dt>Subtotal</dt>
                <dd className="font-medium tabular-nums text-[var(--tpd-text)]">
                  {formatUSD(subtotalCents)}
                </dd>
              </div>

              {discountCents > 0 ? (
                <div className="flex items-center justify-between text-emerald-300">
                  <dt>
                    Descuento{" "}
                    {appliedCoupon ? (
                      <span className="font-mono text-xs">
                        ({appliedCoupon.code})
                      </span>
                    ) : null}
                  </dt>
                  <dd className="font-medium tabular-nums">
                    -{formatUSD(discountCents)}
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between text-[var(--tpd-text-muted)]">
                <dt>Envío</dt>
                <dd
                  className={`font-medium tabular-nums ${
                    shippingCents === 0
                      ? "text-emerald-300"
                      : "text-[var(--tpd-text)]"
                  }`}
                >
                  {shippingCents === 0 ? "Gratis" : formatUSD(shippingCents)}
                </dd>
              </div>
            </dl>

            <div className="flex items-baseline justify-between border-t border-[var(--tpd-border)] pt-4">
              <span className="text-sm font-medium text-[var(--tpd-text-muted)]">
                Total a pagar
              </span>
              <span className="text-2xl font-semibold tabular-nums text-[var(--tpd-text)]">
                {formatUSD(finalTotalCents)}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
