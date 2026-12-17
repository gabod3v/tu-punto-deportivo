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
    <div className="min-h-[calc(100svh-8rem)] bg-[var(--tpd-bg)]">
      <div className="mx-auto flex min-h-[calc(100svh-10rem)] max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-7 sm:p-9">
          <div className="mb-7">
            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--brand-secondary-text)" }}
            >
              Tu Punto Deportivo · Miembro
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--tpd-text)]">
              Iniciar sesión
            </h1>
            <p className="mt-2 text-sm text-[var(--tpd-text-muted)]">
              Ingresa con tu correo para consultar tu historial de pedidos y
              acceder a tus beneficios.
            </p>
          </div>

          <LoginForm redirectTo={redirectParam} />
        </div>
      </div>
    </div>
  );
}
