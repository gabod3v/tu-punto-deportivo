"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider, useCart } from "@/context/CartContext";
import { CartDrawer } from "@/components/layout/CartDrawer";

function CartToastRegion() {
  const { toast, dismissToast } = useCart();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2"
    >
      {toast ? (
        <div
          className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${
            toast.tone === "success"
              ? "border-[#C6FF00]/40 bg-[#101218]/95 text-white"
              : toast.tone === "warning"
                ? "border-amber-400/40 bg-[#141210]/95 text-amber-100"
                : toast.tone === "error"
                  ? "border-rose-500/40 bg-[#181014]/95 text-rose-100"
                  : "border-white/15 bg-[#101218]/95 text-white"
          }`}
        >
          <span className="mt-0.5 shrink-0">
            {toast.tone === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
            ) : toast.tone === "warning" || toast.tone === "error" ? (
              <AlertTriangle
                className={`h-4 w-4 ${
                  toast.tone === "error" ? "text-rose-400" : "text-amber-300"
                }`}
                aria-hidden="true"
              />
            ) : (
              <Info className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            )}
          </span>
          <p className="leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Cerrar notificación"
            className="ml-auto shrink-0 rounded-md p-1 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <CartDrawer />
        <CartToastRegion />
      </CartProvider>
    </AuthProvider>
  );
}
