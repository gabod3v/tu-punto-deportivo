"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Search,
  Tag,
  User,
  X,
} from "lucide-react";
import { formatOrderDate, formatUSD, ORDER_STATUS_META } from "@/lib/format";

export type OrderStatus = "pendiente" | "enviado" | "entregado";

export interface AdminOrderItem {
  id: string;
  productName: string;
  productSlug: string;
  productImage: string;
  size: string;
  unitPriceCents: number;
  quantity: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostal: string;
  shippingCountry: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
  items: AdminOrderItem[];
}

const STATUS_FILTERS: Array<{
  value: "todos" | OrderStatus;
  label: string;
}> = [
  { value: "todos", label: "Todos" },
  { value: "pendiente", label: "Pendiente" },
  { value: "enviado", label: "Enviado" },
  { value: "entregado", label: "Entregado" },
];

export function OrderManager({
  initialOrders,
}: {
  initialOrders: AdminOrder[];
}) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<"todos" | OrderStatus>(
    "todos"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusDrafts, setStatusDrafts] = useState<Record<string, OrderStatus>>(
    () =>
      Object.fromEntries(
        initialOrders.map((order) => [
          order.id,
          (order.status as OrderStatus) || "pendiente",
        ])
      )
  );
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const countsByStatus = useMemo(() => {
    const counts = {
      todos: orders.length,
      pendiente: 0,
      enviado: 0,
      entregado: 0,
    };
    for (const order of orders) {
      if (order.status === "pendiente") counts.pendiente += 1;
      else if (order.status === "enviado") counts.enviado += 1;
      else if (order.status === "entregado") counts.entregado += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "todos" && order.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query) ||
        order.shippingCity.toLowerCase().includes(query)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  async function handleStatusSubmit(
    event: React.FormEvent<HTMLFormElement>,
    order: AdminOrder
  ) {
    event.preventDefault();
    const nextStatus = statusDrafts[order.id] ?? (order.status as OrderStatus);

    setSavingOrderId(order.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(
          payload.error || "No fue posible actualizar el estado del pedido."
        );
      }

      const updatedStatus: string = payload.order.status;
      const updatedAt: string =
        payload.order.updatedAt ?? new Date().toISOString();

      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id
            ? { ...item, status: updatedStatus, updatedAt }
            : item
        )
      );
      setStatusDrafts((prev) => ({
        ...prev,
        [order.id]: updatedStatus as OrderStatus,
      }));

      const statusLabel =
        ORDER_STATUS_META[updatedStatus]?.label ?? updatedStatus;
      setFeedback({
        type: "success",
        text: `Pedido ${order.orderNumber} actualizado a estado "${statusLabel}".`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Error al actualizar el pedido.",
      });
    } finally {
      setSavingOrderId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header, Filter Pills & Search */}
      <div className="space-y-4 rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--tpd-text)]">
              Gestión de pedidos
            </h2>
            <p className="mt-1 text-sm text-[var(--tpd-text-muted)]">
              Supervisa compras, direcciones de entrega y actualiza el estado de
              cada envío
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filtrar pedidos por estado"
            className="flex flex-wrap items-center gap-2"
          >
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.value;
              const count = countsByStatus[filter.value];
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-[var(--brand-accent-fg)]"
                      : "border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] text-[var(--tpd-text-muted)] hover:border-[var(--tpd-border-strong)] hover:text-[var(--tpd-text)]"
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
                      active
                        ? "bg-[var(--brand-accent-fg)]/12 text-[var(--brand-accent-fg)]"
                        : "bg-[var(--tpd-tile)] text-[var(--tpd-text-muted)]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="order-search" className="sr-only">
              Buscar por número de pedido, cliente o ciudad
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tpd-text-subtle)]"
              aria-hidden="true"
            />
            <input
              id="order-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar pedido, cliente o correo..."
              className="min-h-[48px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] pl-11 pr-4 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live status feedback */}
      <div role="status" aria-live="polite" className="min-h-[1px]">
        {feedback ? (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/40 bg-rose-500/10 text-rose-300"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Cerrar notificación"
              className="rounded-full p-1 text-current opacity-80 hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-6 py-14 text-center">
          <p className="text-base font-medium text-[var(--tpd-text)]">
            No hay pedidos que coincidan con el filtro seleccionado.
          </p>
          <p className="mt-1 text-sm text-[var(--tpd-text-muted)]">
            Selecciona otro estado o limpia el buscador para ver todos los
            pedidos.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const statusMeta =
              ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pendiente;
            const selectedStatus =
              statusDrafts[order.id] ?? (order.status as OrderStatus);
            const isSaving = savingOrderId === order.id;
            const hasPendingChange = selectedStatus !== order.status;
            const selectId = `order-status-${order.id}`;

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[var(--tpd-border)] bg-[var(--tpd-surface)] p-5 sm:p-6"
              >
                {/* Top row: order header + explicit status form */}
                <div className="flex flex-col gap-4 border-b border-[var(--tpd-border)] pb-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-mono text-lg font-semibold text-[var(--tpd-text)]">
                        {order.orderNumber}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                      {order.couponCode ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          {order.couponCode}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-[var(--tpd-text-subtle)]">
                      Registrado el {formatOrderDate(order.createdAt)}
                    </p>
                  </div>

                  {/* Explicit status update form */}
                  <form
                    onSubmit={(e) => handleStatusSubmit(e, order)}
                    className="flex flex-col gap-2 sm:flex-row sm:items-end"
                  >
                    <div>
                      <label
                        htmlFor={selectId}
                        className="mb-1 block text-xs font-medium text-[var(--tpd-text-muted)]"
                      >
                        Estado del pedido
                      </label>
                      <select
                        id={selectId}
                        value={selectedStatus}
                        onChange={(e) =>
                          setStatusDrafts((prev) => ({
                            ...prev,
                            [order.id]: e.target.value as OrderStatus,
                          }))
                        }
                        className="min-h-[46px] w-full rounded-xl border border-[var(--tpd-border-strong)] bg-[var(--tpd-input)] px-4 text-base text-[var(--tpd-text)] focus:border-[var(--brand-accent)] focus:outline-none sm:w-44"
                      >
                        <option value="pendiente" className="bg-[var(--tpd-input)]">
                          Pendiente
                        </option>
                        <option value="enviado" className="bg-[var(--tpd-input)]">
                          Enviado
                        </option>
                        <option value="entregado" className="bg-[var(--tpd-input)]">
                          Entregado
                        </option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className={`min-h-[46px] px-5 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                        hasPendingChange ? "btn-nike" : "btn-nike-outline"
                      }`}
                    >
                      {isSaving ? "Actualizando..." : "Actualizar"}
                    </button>
                  </form>
                </div>

                {/* Middle grid: Customer & Shipping + Financial Summary */}
                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
                  <div className="space-y-3 rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-input)] p-4 lg:col-span-2">
                    <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-subtle)]">
                      Cliente y dirección de envío
                    </h4>

                    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <p className="flex items-center gap-2 font-medium text-[var(--tpd-text)]">
                          <User
                            className="h-4 w-4 text-[var(--tpd-text-muted)]"
                            aria-hidden="true"
                          />
                          <span>{order.customerName}</span>
                        </p>
                        <p className="flex items-center gap-2 text-[var(--tpd-text-muted)]">
                          <Mail
                            className="h-4 w-4 text-[var(--tpd-text-subtle)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{order.customerEmail}</span>
                        </p>
                        <p className="flex items-center gap-2 text-[var(--tpd-text-muted)]">
                          <Phone
                            className="h-4 w-4 text-[var(--tpd-text-subtle)]"
                            aria-hidden="true"
                          />
                          <span>{order.customerPhone}</span>
                        </p>
                        {order.user ? (
                          <p className="pt-1 text-xs text-[var(--tpd-text-subtle)]">
                            Cuenta registrada: {order.user.email}
                          </p>
                        ) : (
                          <p className="pt-1 text-xs text-[var(--tpd-text-subtle)]">
                            Compra como invitado
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <p className="flex items-start gap-2 text-[var(--tpd-text-muted)]">
                          <MapPin
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tpd-text-muted)]"
                            aria-hidden="true"
                          />
                          <span>
                            {order.shippingAddress}
                            <br />
                            {order.shippingCity}
                            {order.shippingPostal
                              ? `, ${order.shippingPostal}`
                              : ""}
                            <br />
                            {order.shippingCountry}
                          </span>
                        </p>
                        {order.notes ? (
                          <p className="rounded-lg border border-[var(--tpd-border)] bg-[var(--tpd-surface)] px-3 py-2 text-xs text-[var(--tpd-text-muted)]">
                            <span className="font-medium text-[var(--tpd-text)]">
                              Notas:
                            </span>{" "}
                            {order.notes}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Financial summary */}
                  <div className="flex flex-col justify-between rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-input)] p-4">
                    <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-subtle)]">
                      Resumen de pago
                    </h4>

                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex items-center justify-between text-[var(--tpd-text-muted)]">
                        <dt>Subtotal</dt>
                        <dd className="tabular-nums text-[var(--tpd-text)]">
                          {formatUSD(order.subtotalCents)}
                        </dd>
                      </div>

                      {order.discountCents > 0 ? (
                        <div className="flex items-center justify-between text-emerald-300">
                          <dt>
                            Descuento
                            {order.couponCode ? ` (${order.couponCode})` : ""}
                          </dt>
                          <dd className="tabular-nums">
                            -{formatUSD(order.discountCents)}
                          </dd>
                        </div>
                      ) : null}

                      <div className="flex items-center justify-between text-[var(--tpd-text-muted)]">
                        <dt>Envío</dt>
                        <dd
                          className={`tabular-nums ${
                            order.shippingCents === 0
                              ? "text-emerald-300"
                              : "text-[var(--tpd-text)]"
                          }`}
                        >
                          {order.shippingCents === 0
                            ? "Gratis"
                            : formatUSD(order.shippingCents)}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--tpd-border)] pt-2.5 text-base font-semibold text-[var(--tpd-text)]">
                        <dt>Total</dt>
                        <dd className="tabular-nums">
                          {formatUSD(order.totalCents)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Itemized list */}
                <div className="mt-5">
                  <h4 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--tpd-text-subtle)]">
                    Artículos ({order.items.length})
                  </h4>
                  <ul className="divide-y divide-[var(--tpd-border)] rounded-xl border border-[var(--tpd-border)] bg-[var(--tpd-input)]">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[var(--tpd-surface)]">
                            {item.productImage ? (
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[var(--tpd-text)]">
                              {item.productName}
                            </p>
                            <p className="text-xs text-[var(--tpd-text-muted)]">
                              Talla{" "}
                              <span className="font-medium text-[var(--tpd-text)]">
                                {item.size}
                              </span>{" "}
                              · {item.quantity} ×{" "}
                              {formatUSD(item.unitPriceCents)}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-medium tabular-nums text-[var(--tpd-text)]">
                          {formatUSD(item.unitPriceCents * item.quantity)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
