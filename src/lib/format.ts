export const STANDARD_SHIPPING_CENTS = 1200; // $12.00 USD

export function formatUSD(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function formatOrderDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  pendiente: {
    label: "Pendiente",
    badgeClass:
      "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  },
  enviado: {
    label: "Enviado",
    badgeClass: "bg-sky-500/15 text-sky-300 border border-sky-500/30",
  },
  entregado: {
    label: "Entregado",
    badgeClass:
      "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  },
};

export const CATEGORIES = [
  "Running",
  "Training",
  "Outdoor",
  "Accesorios",
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "UNICA"] as const;
