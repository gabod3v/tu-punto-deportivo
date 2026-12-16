import type { Metadata } from "next";
import { LoginForm } from "@/components/store/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description:
    "Accede a tu cuenta de Tu Punto Deportivo para consultar tus pedidos y agilizar tus compras.",
};

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const sp = await searchParams;
  const redirectParam = Array.isArray(sp.redirect)
    ? sp.redirect[0]
    : sp.redirect;

  return (
    <div className="mx-auto flex min-h-[calc(100svh-12rem)] max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-white/10 bg-[#101218] p-7 shadow-2xl sm:p-9">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6FF00]">
            Tu Punto Deportivo
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-extrabold uppercase tracking-wide text-white">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-sm text-white/65">
            Ingresa con tu correo para ver tu historial de pedidos o administrar el catálogo.
          </p>
        </div>

        <LoginForm redirectTo={redirectParam} />
      </div>
    </div>
  );
}
