"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "tpd_cart_v1";

export interface CartItem {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  size: string;
  priceCents: number;
  quantity: number;
  maxStock: number;
  imageUrl: string;
}

export type CartToastTone = "success" | "warning" | "info" | "error";

export interface CartToast {
  message: string;
  tone: CartToastTone;
}

interface SyncedVariantInfo {
  stock: number;
  priceCents: number;
  active: boolean;
  productName: string;
  productSlug: string;
  imageUrl: string;
  size: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  itemCount: number;
  subtotalCents: number;
  toast: CartToast | null;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: string, nextQty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  showToast: (message: string, tone?: CartToastTone) => void;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartItem =>
          Boolean(entry) &&
          typeof entry.variantId === "string" &&
          typeof entry.productId === "string" &&
          typeof entry.productSlug === "string" &&
          typeof entry.productName === "string" &&
          typeof entry.size === "string" &&
          typeof entry.priceCents === "number" &&
          typeof entry.quantity === "number" &&
          typeof entry.maxStock === "number" &&
          typeof entry.imageUrl === "string" &&
          entry.quantity > 0
      )
      .map((entry) => ({
        ...entry,
        quantity: Math.max(1, Math.floor(entry.quantity)),
        maxStock: Math.max(0, Math.floor(entry.maxStock)),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const itemsRef = useRef<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<CartToast | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commitItems = useCallback((nextItems: CartItem[]) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, tone: CartToastTone = "info") => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({ message, tone });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3600);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Hydrate cart from localStorage and sync live stock & prices with backend
  useEffect(() => {
    const stored = parseStoredCart(window.localStorage.getItem(STORAGE_KEY));
    commitItems(stored);
    setHydrated(true);

    if (stored.length === 0) return;

    let cancelled = false;

    async function syncCartWithServer(initialItems: CartItem[]) {
      try {
        const response = await fetch("/api/cart/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantIds: initialItems.map((i) => i.variantId),
          }),
        });
        if (!response.ok || cancelled) return;

        const data = (await response.json()) as {
          variants?: Record<string, SyncedVariantInfo>;
        };
        const variantMap = data.variants ?? {};

        let removedCount = 0;
        let clampedCount = 0;

        const nextItems: CartItem[] = [];
        for (const item of itemsRef.current) {
          const live = variantMap[item.variantId];
          if (!live || !live.active || live.stock <= 0) {
            removedCount += 1;
            continue;
          }
          const nextQty = Math.min(item.quantity, live.stock);
          if (nextQty < item.quantity) {
            clampedCount += 1;
          }
          nextItems.push({
            ...item,
            productName: live.productName || item.productName,
            productSlug: live.productSlug || item.productSlug,
            imageUrl: live.imageUrl || item.imageUrl,
            size: live.size || item.size,
            priceCents: live.priceCents,
            maxStock: live.stock,
            quantity: Math.max(1, nextQty),
          });
        }

        commitItems(nextItems);

        if (!cancelled && (removedCount > 0 || clampedCount > 0)) {
          showToast(
            "Actualizamos tu carrito según el stock y disponibilidad actual.",
            "warning"
          );
        }
      } catch {
        // Silent fallback if network is temporarily unavailable
      }
    }

    void syncCartWithServer(stored);

    return () => {
      cancelled = true;
    };
  }, [commitItems, showToast]);

  // Persist to localStorage after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (incoming: CartItem) => {
      const requestedQty = Math.max(1, Math.floor(incoming.quantity));
      if (incoming.maxStock <= 0) {
        showToast(
          `${incoming.productName} (${incoming.size}) no tiene stock disponible.`,
          "warning"
        );
        return;
      }

      const prev = itemsRef.current;
      const idx = prev.findIndex((i) => i.variantId === incoming.variantId);

      if (idx === -1) {
        const clampedQty = Math.min(requestedQty, incoming.maxStock);
        const nextItems: CartItem[] = [
          ...prev,
          {
            ...incoming,
            quantity: clampedQty,
          },
        ];
        commitItems(nextItems);
        if (clampedQty < requestedQty) {
          showToast(
            `Agregamos ${clampedQty} unidad(es) de ${incoming.productName} (${incoming.size}) — máximo disponible en stock.`,
            "warning"
          );
        } else {
          showToast(
            `${incoming.productName} (${incoming.size}) agregado al carrito.`,
            "success"
          );
        }
        return;
      }

      const existing = prev[idx];
      const effectiveMax = Math.max(0, incoming.maxStock);
      if (existing.quantity >= effectiveMax) {
        const updated = [...prev];
        updated[idx] = { ...existing, maxStock: effectiveMax };
        commitItems(updated);
        showToast(
          `Stock máximo alcanzado (${effectiveMax}) para ${existing.productName} (${existing.size}).`,
          "warning"
        );
        return;
      }

      const combined = existing.quantity + requestedQty;
      const clamped = Math.min(combined, effectiveMax);
      const updated = [...prev];
      updated[idx] = {
        ...existing,
        priceCents: incoming.priceCents,
        imageUrl: incoming.imageUrl || existing.imageUrl,
        maxStock: effectiveMax,
        quantity: clamped,
      };
      commitItems(updated);

      if (combined > effectiveMax) {
        showToast(
          `Ajustamos ${existing.productName} (${existing.size}) al stock máximo disponible (${effectiveMax}).`,
          "warning"
        );
      } else {
        showToast(
          `${existing.productName} (${existing.size}) actualizado en tu carrito.`,
          "success"
        );
      }
    },
    [commitItems, showToast]
  );

  const updateQuantity = useCallback(
    (variantId: string, nextQty: number) => {
      let warningMessage: string | null = null;
      const nextItems = itemsRef.current.map((item) => {
        if (item.variantId !== variantId) return item;
        const safeMax = Math.max(1, item.maxStock);
        if (nextQty > safeMax) {
          warningMessage = `Solo hay ${safeMax} unidad(es) disponibles de ${item.productName} (${item.size}).`;
        }
        const clamped = Math.max(1, Math.min(Math.floor(nextQty), safeMax));
        return { ...item, quantity: clamped };
      });

      commitItems(nextItems);

      if (warningMessage) {
        showToast(warningMessage, "warning");
      }
    },
    [commitItems, showToast]
  );

  const removeItem = useCallback(
    (variantId: string) => {
      const target = itemsRef.current.find((i) => i.variantId === variantId);
      const nextItems = itemsRef.current.filter(
        (i) => i.variantId !== variantId
      );
      commitItems(nextItems);
      if (target) {
        showToast(
          `${target.productName} (${target.size}) eliminado del carrito.`,
          "info"
        );
      }
    },
    [commitItems, showToast]
  );

  const clearCart = useCallback(() => {
    commitItems([]);
  }, [commitItems]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalCents = useMemo(
    () => items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      hydrated,
      itemCount,
      subtotalCents,
      toast,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      showToast,
      dismissToast,
    }),
    [
      items,
      isOpen,
      hydrated,
      itemCount,
      subtotalCents,
      toast,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      showToast,
      dismissToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart debe utilizarse dentro de CartProvider.");
  }
  return ctx;
}
