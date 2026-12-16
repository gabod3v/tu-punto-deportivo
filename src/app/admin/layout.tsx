import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, ShieldCheck, Store, User } from "lucide-react";
import { getSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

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
  const session = await getSession();

  if (!session) {
    redirect("/login?redirect=/admin");
  }

  if (session.role !== "ADMIN") {
    return (
      <section className="mx-auto flex min-h-[calc(100svh-8rem)] max-w-2xl items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-2xl border border-rose-500/30 bg-[#141720] p-8 text-center shadow-2xl sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
            Error 403 · Acceso denegado
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
            Acceso restringido: esta sección es exclusiva para administradores
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
            Tu sesión actual ({session.email}) tiene permisos de cliente y no
            cuenta con autorización para gestionar el catálogo ni los pedidos de
            la tienda.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/cuenta"
              className="btn-volt inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm sm:w-auto"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Ir a mi cuenta</span>
            </Link>
            <Link
              href="/tienda"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/10 sm:w-auto"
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
    <div className="min-h-[calc(100svh-4rem)] bg-[#07080B]">
      <div className="border-b border-white/10 bg-[#101218]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6FF00]">
                Centro de control
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
                Panel de administración
              </h1>
            </div>

            <div className="inline-flex items-center gap-3 self-start rounded-xl border border-[#C6FF00]/25 bg-[#141720] px-4 py-2.5 sm:self-auto">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C6FF00]/15 text-[#C6FF00]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-white">
                  {session.name}
                </p>
                <p className="text-xs text-white/60">{session.email}</p>
              </div>
            </div>
          </div>

          <AdminNav />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}
