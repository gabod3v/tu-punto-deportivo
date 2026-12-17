"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Tag, Truck } from "lucide-react";

const ACCOUNT_COUPONS = [
  {
    code: "BIENVENIDA10",
    title: "10 % OFF en todo el catálogo",
    detail: "Aplica directamente sobre el subtotal sin monto mínimo.",
    icon: Tag,
  },
  {
    code: "ENVIOGRATIS",
    title: "Envío estándar gratis",
    detail: "Disponible en pedidos superiores a $100.00 USD.",
    icon: Truck,
  },
] as const;

export function AccountBenefits() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = async (code: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
    } catch {
      // Keep UI feedback resilient even if clipboard permissions are restricted
    }

    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2400);
  };

  return (
    <section
      aria-labelledby="account-benefits-heading"
      className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--brand-secondary-text)" }}
          >
            Beneficios activos de miembro
          </p>
          <h2
            id="account-benefits-heading"
            className="mt-1 text-xl font-medium tracking-tight text-[var(--tpd-text)]"
          >
            Tus cupones exclusivos
          </h2>
        </div>

        <Link
          href="/tienda"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
        >
          <span>Usar en tienda</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {ACCOUNT_COUPONS.map((coupon) => {
          const Icon = coupon.icon;
          const isCopied = copiedCode === coupon.code;
          return (
            <div
              key={coupon.code}
              className="flex flex-col justify-between rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4"
            >
              <div>
                <div
                  className="flex items-center gap-2"
                  style={{ color: "var(--brand-secondary-text)" }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="font-mono text-sm font-semibold tracking-[0.08em]">
                    {coupon.code}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--tpd-text)]">
                  {coupon.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                  {coupon.detail}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy(coupon.code)}
                className={`mt-4 inline-flex min-h-[38px] w-full items-center justify-center gap-2 px-4 py-2 text-xs ${
                  isCopied ? "btn-nike" : "btn-nike-outline"
                }`}
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar código</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <span className="sr-only" aria-live="polite">
        {copiedCode ? `Código ${copiedCode} copiado al portapapeles.` : ""}
      </span>
    </section>
  );
}
