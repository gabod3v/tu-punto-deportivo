"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function AccountLogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();
  const [pending, setPending] = useState(false);

  const handleLogout = async () => {
    if (pending) return;
    setPending(true);
    try {
      await logout();
      router.push("/");
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      disabled={pending}
      onClick={handleLogout}
      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[var(--tpd-border-strong)] bg-transparent px-4 py-2.5 text-sm font-medium text-[var(--tpd-text-muted)] transition-colors hover:border-rose-500/45 hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="h-4 w-4" aria-hidden="true" />
      )}
      {pending ? "Cerrando sesión..." : "Cerrar sesión"}
    </button>
  );
}
