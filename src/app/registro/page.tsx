import type { Metadata } from "next";
import { RegisterForm } from "@/components/store/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Regístrate en Tu Punto Deportivo para guardar tu historial de pedidos y acelerar tus compras.",
};

export default function RegisterPage() {
  return (
    <div className="min-h-[calc(100svh-8rem)] bg-[#080808]">
      <div className="mx-auto flex min-h-[calc(100svh-10rem)] max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-white/[0.08] bg-[#111111] p-7 sm:p-9">
          <div className="mb-7">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
              Tu Punto Deportivo · Member
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Crear cuenta
            </h1>
            <p className="mt-2 text-sm text-neutral-400">
              Lleva el control de tus envíos y accede rápidamente a tus próximos
              pedidos.
            </p>
          </div>

          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
