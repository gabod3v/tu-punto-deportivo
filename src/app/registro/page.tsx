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
    <div className="min-h-[calc(100svh-8rem)] bg-[#080808]">
      <div className="mx-auto flex min-h-[calc(100svh-10rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid w-full gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left editorial panel: Beneficios al crear tu cuenta */}
          <section
            aria-labelledby="register-benefits-heading"
            className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#111111] p-7 sm:p-9 lg:col-span-5"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
                Tu Punto Deportivo · Miembro
              </p>
              <h2
                id="register-benefits-heading"
                className="mt-2.5 font-display text-3xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] text-white sm:text-4xl"
              >
                BENEFICIOS AL CREAR TU CUENTA.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                Al completar tu registro desbloqueas tus cupones de bienvenida
                disponibles directamente en tu panel de cuenta.
              </p>

              <ul className="mt-7 space-y-4">
                {MEMBER_BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <li
                      key={benefit.title}
                      className="rounded-2xl border border-white/[0.08] bg-[#141414] p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#181818] text-white">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          {benefit.code ? (
                            <span className="inline-block rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-white">
                              {benefit.code}
                            </span>
                          ) : null}
                          <p
                            className={`${
                              benefit.code ? "mt-1.5" : ""
                            } text-sm font-medium text-white`}
                          >
                            {benefit.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="mt-7 border-t border-white/[0.08] pt-5 text-xs leading-relaxed text-neutral-500">
              Válido en Nike, Adidas, Puma, Under Armour, New Balance y On
              Cloud.
            </p>
          </section>

          {/* Right signup form card */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#111111] p-7 sm:p-9 lg:col-span-7">
            <div className="mb-7">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
                Registro gratuito
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                Crear cuenta
              </h1>
              <p className="mt-2 text-sm text-neutral-400">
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
