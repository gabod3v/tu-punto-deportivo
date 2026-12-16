import type { Metadata } from "next";
import { PackageCheck, Tag, Truck } from "lucide-react";
import { RegisterForm } from "@/components/store/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Regístrate en Tu Punto Deportivo para activar beneficios de bienvenida, guardar tu historial de pedidos y acelerar tus compras.",
};

const MEMBER_BENEFITS = [
  {
    icon: Tag,
    code: "BIENVENIDA10",
    title: "10 % OFF en tu pedido",
    description:
      "Descuento directo sobre el subtotal al comprar cualquiera de nuestras marcas oficiales.",
  },
  {
    icon: Truck,
    code: "ENVIOGRATIS",
    title: "Envío gratis sobre $100 USD",
    description:
      "Envío estándar sin costo en compras que superen $100.00 USD al finalizar tu pedido.",
  },
  {
    icon: PackageCheck,
    code: null,
    title: "Historial y seguimiento en tiempo real",
    description:
      "Consulta el estado de tus pedidos, tallas elegidas y códigos activos desde Mi cuenta.",
  },
];

export default function RegisterPage() {
  return (
    <div className="min-h-[calc(100svh-8rem)] bg-[var(--tpd-bg)]">
      <div className="mx-auto flex min-h-[calc(100svh-10rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid w-full gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left editorial panel: Beneficios al crear tu cuenta */}
          <section
            aria-labelledby="register-benefits-heading"
            className="flex flex-col justify-between rounded-3xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-7 sm:p-9 lg:col-span-5"
          >
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--brand-secondary-text)" }}
              >
                Tu Punto Deportivo · Miembro
              </p>
              <h2
                id="register-benefits-heading"
                className="mt-2.5 font-display text-3xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] text-[var(--tpd-text)] sm:text-4xl"
              >
                BENEFICIOS AL CREAR TU CUENTA.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--tpd-text-muted)]">
                Al completar tu registro desbloqueas tus cupones de bienvenida
                disponibles directamente en tu panel de cuenta.
              </p>

              <ul className="mt-7 space-y-4">
                {MEMBER_BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <li
                      key={benefit.title}
                      className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-tile)] p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] text-[var(--tpd-text)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          {benefit.code ? (
                            <span
                              className="inline-block rounded-md border border-[var(--tpd-border-strong)] bg-[var(--tpd-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.08em]"
                              style={{ color: "var(--brand-secondary-text)" }}
                            >
                              {benefit.code}
                            </span>
                          ) : null}
                          <p
                            className={`${
                              benefit.code ? "mt-1.5" : ""
                            } text-sm font-medium text-[var(--tpd-text)]`}
                          >
                            {benefit.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--tpd-text-muted)]">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="mt-7 border-t border-[var(--tpd-border)] pt-5 text-xs leading-relaxed text-[var(--tpd-text-subtle)]">
              Válido en Nike, Adidas, Puma, Under Armour, New Balance y On
              Cloud.
            </p>
          </section>

          {/* Right signup form card */}
          <div className="rounded-3xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-7 sm:p-9 lg:col-span-7">
            <div className="mb-7">
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--brand-secondary-text)" }}
              >
                Registro gratuito
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--tpd-text)]">
                Crear cuenta
              </h1>
              <p className="mt-2 text-sm text-[var(--tpd-text-muted)]">
                Completa tus datos para activar tus beneficios y llevar el
                control de cada envío.
              </p>
            </div>

            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
