import type { Metadata } from "next";
import { RegisterForm } from "@/components/store/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Regístrate en Tu Punto Deportivo para guardar tu historial de pedidos y acelerar tus compras.",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-12rem)] max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-white/10 bg-[#101218] p-7 shadow-2xl sm:p-9">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6FF00]">
            Únete a la comunidad
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-extrabold uppercase tracking-wide text-white">
            Crear cuenta
          </h1>
          <p className="mt-2 text-sm text-white/65">
            Lleva el control de tus envíos y accede rápidamente a tus próximos pedidos.
          </p>
        </div>

        <RegisterForm />
      </div>
    </div>
  );
}
