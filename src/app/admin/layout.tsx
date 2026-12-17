import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, ShieldCheck, Store, User } from "lucide-react";
import { getSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { getStoreConfig } from "@/modules/settings/service";

export const metadata: Metadata = {
  title: "Administración",
  description:
    "Panel de administración de Tu Punto Deportivo para gestión de catálogo, inventario y pedidos.",
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [session, storeConfig] = await Promise.all([
    getSession(),
    getStoreConfig(),
  ]);

  if (!session) {
    redirect("/login?redirect=/admin");
  }

  if (session.role !== "ADMIN") {
    return (
      <section className="mx-auto flex min-h-[calc(100svh-8rem)] max-w-2xl items-center justify-center bg-[var(--tpd-bg)] px-4 py-16 sm:px-6">
        <div className="w-full rounded-3xl border border-rose-500/30 bg-[var(--tpd-surface)] p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="text-xs font-medium uppercase tracking-[0.2em] text-rose-400">
            Error 403 · Acceso denegado
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--tpd-text)] sm:text-3xl">
            Acceso restringido: esta sección es exclusiva para administradores
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--tpd-text-muted)] sm:text-base">
            Tu sesión actual ({session.email}) tiene permisos de cliente y no
            cuenta con autorización para gestionar el catálogo ni los pedidos de
            la tienda.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/cuenta"
              className="btn-nike inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-6 py-3 text-sm sm:w-auto"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Ir a mi cuenta</span>
            </Link>
            <Link
              href="/tienda"
              className="btn-nike-outline inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-6 py-3 text-sm sm:w-auto"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>Volver a la tienda</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-[var(--tpd-bg)]">
      <div className="border-b border-[var(--tpd-border)] bg-[var(--tpd-surface)]">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--tpd-text-subtle)]">
                Centro de control · {storeConfig.storeName}
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--tpd-text)] sm:text-3xl">
                Panel de administración
              </h1>
              <p className="mt-1 text-xs text-[var(--tpd-text-muted)]">
                {storeConfig.storeName} · {storeConfig.tagline}
              </p>
            </div>

            <div className="inline-flex items-center gap-3 self-start rounded-full border border-[var(--tpd-border)] bg-[var(--tpd-input)] py-2 pl-2.5 pr-5 sm:self-auto">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tpd-tile)] text-[var(--tpd-text)]">
                <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="text-left">
                <p className="text-sm font-medium leading-tight text-[var(--tpd-text)]">
                  {session.name}
                </p>
                <p className="text-xs text-[var(--tpd-text-muted)]">{session.email}</p>
              </div>
            </div>
          </div>

          <AdminNav />
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        {children}
      </div>
    </div>
  );
}
