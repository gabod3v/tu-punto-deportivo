"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Pencil,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { CATEGORIES, formatUSD, SIZES } from "@/lib/format";

export interface AdminProductVariant {
  id: string;
  size: string;
  stock: number;
  sku: string;
}

export interface AdminProductImage {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  priceCents: number;
  colorway: string;
  accentHex: string;
  featured: boolean;
  active: boolean;
  images: AdminProductImage[];
  variants: AdminProductVariant[];
  createdAt: string;
  updatedAt: string;
}

interface VariantDraftRow {
  key: string;
  size: string;
  stock: string;
  sku?: string;
}

interface ProductFormState {
  name: string;
  subtitle: string;
  description: string;
  category: (typeof CATEGORIES)[number];
  priceUsd: string;
  colorway: string;
  accentHex: string;
  featured: boolean;
  active: boolean;
  imageUrl: string;
  imageAlt: string;
  variants: VariantDraftRow[];
}

const STUDIO_IMAGE_PRESETS = [
  {
    url: "/images/hero/aeropulse-volt.jpg",
    label: "AeroPulse Volt",
  },
  {
    url: "/images/hero/aeropulse-crimson.jpg",
    label: "AeroPulse Crimson",
  },
  {
    url: "/images/hero/aeropulse-cobalt.jpg",
    label: "AeroPulse Cobalt",
  },
  {
    url: "/images/products/carbon-running-sneakers.jpg",
    label: "Carbon Running",
  },
  {
    url: "/images/products/compression-tshirt.jpg",
    label: "Camiseta Compresión",
  },
  {
    url: "/images/products/running-shorts.jpg",
    label: "Shorts Running",
  },
  {
    url: "/images/products/tech-fleece-joggers.jpg",
    label: "Joggers Tech Fleece",
  },
  {
    url: "/images/products/thermal-training-hoodie.jpg",
    label: "Sudadera Térmica",
  },
  {
    url: "/images/products/trail-windbreaker.jpg",
    label: "Cortavientos Trail",
  },
  {
    url: "/images/products/seamless-sports-tank.jpg",
    label: "Camiseta Seamless",
  },
  {
    url: "/images/products/waterproof-gym-duffel.jpg",
    label: "Bolso Impermeable",
  },
] as const;

const ACCENT_PRESETS = ["#C6FF00", "#38BDF8", "#F43F5E", "#F59E0B", "#A855F7"];

function buildStockDraftMap(
  products: AdminProduct[]
): Record<string, Record<string, string>> {
  const map: Record<string, Record<string, string>> = {};
  for (const product of products) {
    map[product.id] = {};
    for (const variant of product.variants) {
      map[product.id][variant.size] = String(variant.stock);
    }
  }
  return map;
}

function createEmptyFormState(): ProductFormState {
  return {
    name: "",
    subtitle: "",
    description: "",
    category: "Running",
    priceUsd: "89.00",
    colorway: "Negro Obsidiana / Volt",
    accentHex: "#C6FF00",
    featured: false,
    active: true,
    imageUrl: STUDIO_IMAGE_PRESETS[0].url,
    imageAlt: "",
    variants: [
      { key: "row-s", size: "S", stock: "10" },
      { key: "row-m", size: "M", stock: "12" },
      { key: "row-l", size: "L", stock: "8" },
    ],
  };
}

function formStateFromProduct(product: AdminProduct): ProductFormState {
  const validCategory = (CATEGORIES as readonly string[]).includes(
    product.category
  )
    ? (product.category as (typeof CATEGORIES)[number])
    : "Running";

  return {
    name: product.name,
    subtitle: product.subtitle,
    description: product.description,
    category: validCategory,
    priceUsd: (product.priceCents / 100).toFixed(2),
    colorway: product.colorway,
    accentHex: product.accentHex || "#C6FF00",
    featured: product.featured,
    active: product.active,
    imageUrl: product.images[0]?.url || STUDIO_IMAGE_PRESETS[0].url,
    imageAlt: product.images[0]?.alt || product.name,
    variants:
      product.variants.length > 0
        ? product.variants.map((v) => ({
            key: v.id,
            size: v.size,
            stock: String(v.stock),
            sku: v.sku,
          }))
        : [{ key: "row-m", size: "M", stock: "0" }],
  };
}

export function ProductManager({
  initialProducts,
}: {
  initialProducts: AdminProduct[];
}) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Todas");
  const [stockDrafts, setStockDrafts] = useState<
    Record<string, Record<string, string>>
  >(() => buildStockDraftMap(initialProducts));
  const [savingStockId, setSavingStockId] = useState<string | null>(null);

  // Live feedback banner
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Native <dialog> state for Create/Edit
  const productDialogRef = useRef<HTMLDialogElement>(null);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(() =>
    createEmptyFormState()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submittingForm, setSubmittingForm] = useState(false);

  // Native <dialog> state for Delete confirmation
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Open/close native product dialog via showModal()/close()
  useEffect(() => {
    const dialog = productDialogRef.current;
    if (!dialog) return;
    if (isProductModalOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isProductModalOpen]);

  // Open/close native delete dialog via showModal()/close()
  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    if (deleteTarget) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [deleteTarget]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        categoryFilter === "Todas" || product.category === categoryFilter;
      if (!matchesCategory) return false;
      if (!query) return true;

      const matchesName = product.name.toLowerCase().includes(query);
      const matchesCategoryText = product.category
        .toLowerCase()
        .includes(query);
      const matchesColor = product.colorway.toLowerCase().includes(query);
      const matchesSku = product.variants.some((v) =>
        v.sku.toLowerCase().includes(query)
      );
      return matchesName || matchesCategoryText || matchesColor || matchesSku;
    });
  }, [products, searchQuery, categoryFilter]);

  function openCreateModal() {
    setEditingProduct(null);
    setFormState(createEmptyFormState());
    setFormError(null);
    setIsProductModalOpen(true);
  }

  function openEditModal(product: AdminProduct) {
    setEditingProduct(product);
    setFormState(formStateFromProduct(product));
    setFormError(null);
    setIsProductModalOpen(true);
  }

  function closeProductModal() {
    setIsProductModalOpen(false);
    setEditingProduct(null);
    setFormError(null);
  }

  function openDeleteModal(product: AdminProduct) {
    setDeleteTarget(product);
  }

  function closeDeleteModal() {
    setDeleteTarget(null);
  }

  function handleQuickStockChange(
    productId: string,
    size: string,
    value: string
  ) {
    setStockDrafts((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] ?? {}),
        [size]: value,
      },
    }));
  }

  async function handleQuickStockSubmit(
    event: React.FormEvent<HTMLFormElement>,
    product: AdminProduct
  ) {
    event.preventDefault();
    const productDraft = stockDrafts[product.id] ?? {};

    const updatedVariants = product.variants.map((variant) => {
      const raw = productDraft[variant.size] ?? String(variant.stock);
      const parsed = Number.parseInt(raw, 10);
      return {
        size: variant.size,
        stock: Number.isNaN(parsed) ? -1 : parsed,
        sku: variant.sku,
      };
    });

    const invalid = updatedVariants.find(
      (v) => !Number.isInteger(v.stock) || v.stock < 0 || v.stock > 9999
    );
    if (invalid) {
      setStatusMessage({
        type: "error",
        text: `El stock de la talla ${invalid.size} debe ser un número entero entre 0 y 9999.`,
      });
      return;
    }

    setSavingStockId(product.id);
    setStatusMessage(null);

    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variants: updatedVariants }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "No fue posible actualizar el stock.");
      }

      const savedProduct: AdminProduct = payload.product;
      setProducts((prev) =>
        prev.map((item) => (item.id === savedProduct.id ? savedProduct : item))
      );
      setStockDrafts((prev) => ({
        ...prev,
        [savedProduct.id]: Object.fromEntries(
          savedProduct.variants.map((v) => [v.size, String(v.stock)])
        ),
      }));
      setStatusMessage({
        type: "success",
        text: `Stock actualizado para "${savedProduct.name}".`,
      });
    } catch (error) {
      setStatusMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Error al guardar el inventario.",
      });
    } finally {
      setSavingStockId(null);
    }
  }

  function handleAddVariantRow() {
    const usedSizes = new Set(
      formState.variants.map((row) => row.size.toUpperCase())
    );
    const nextSize =
      SIZES.find((size) => !usedSizes.has(size)) ?? SIZES[SIZES.length - 1];

    setFormState((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          key: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          size: nextSize,
          stock: "5",
        },
      ],
    }));
  }

  function handleRemoveVariantRow(rowKey: string) {
    setFormState((prev) => {
      if (prev.variants.length <= 1) return prev;
      return {
        ...prev,
        variants: prev.variants.filter((row) => row.key !== rowKey),
      };
    });
  }

  function handleVariantRowChange(
    rowKey: string,
    field: "size" | "stock",
    value: string
  ) {
    setFormState((prev) => ({
      ...prev,
      variants: prev.variants.map((row) =>
        row.key === rowKey ? { ...row, [field]: value } : row
      ),
    }));
  }

  async function handleProductFormSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setFormError(null);

    const parsedUsd = Number.parseFloat(formState.priceUsd.replace(",", "."));
    if (Number.isNaN(parsedUsd) || parsedUsd < 1) {
      setFormError("Ingresa un precio válido de al menos $1.00 USD.");
      return;
    }
    const priceCents = Math.round(parsedUsd * 100);

    const normalizedSizes = new Set<string>();
    const variantsPayload: Array<{ size: string; stock: number; sku?: string }> =
      [];

    for (const row of formState.variants) {
      const cleanSize = row.size.trim().toUpperCase();
      if (!cleanSize) {
        setFormError("Todas las filas de inventario deben tener una talla.");
        return;
      }
      if (normalizedSizes.has(cleanSize)) {
        setFormError(`La talla "${cleanSize}" está duplicada.`);
        return;
      }
      normalizedSizes.add(cleanSize);

      const parsedStock = Number.parseInt(row.stock, 10);
      if (Number.isNaN(parsedStock) || parsedStock < 0 || parsedStock > 9999) {
        setFormError(
          `El stock para la talla ${cleanSize} debe ser un entero entre 0 y 9999.`
        );
        return;
      }

      variantsPayload.push({
        size: cleanSize,
        stock: parsedStock,
        ...(row.sku ? { sku: row.sku } : {}),
      });
    }

    if (variantsPayload.length === 0) {
      setFormError("Agrega al menos una talla con stock.");
      return;
    }

    const imageUrl = formState.imageUrl.trim();
    if (!imageUrl) {
      setFormError("Indica una URL de imagen para el producto.");
      return;
    }

    const body = {
      name: formState.name.trim(),
      subtitle: formState.subtitle.trim(),
      description: formState.description.trim(),
      category: formState.category,
      priceCents,
      colorway: formState.colorway.trim(),
      accentHex: formState.accentHex.trim() || "#C6FF00",
      featured: formState.featured,
      active: formState.active,
      variants: variantsPayload,
      images: [
        {
          url: imageUrl,
          alt: formState.imageAlt.trim() || formState.name.trim(),
          sortOrder: 0,
        },
      ],
    };

    setSubmittingForm(true);
    setStatusMessage(null);

    try {
      const endpoint = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(
          payload.error || "No fue posible guardar el producto."
        );
      }

      const savedProduct: AdminProduct = payload.product;

      if (editingProduct) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === savedProduct.id ? savedProduct : item
          )
        );
      } else {
        setProducts((prev) => [savedProduct, ...prev]);
      }

      setStockDrafts((prev) => ({
        ...prev,
        [savedProduct.id]: Object.fromEntries(
          savedProduct.variants.map((v) => [v.size, String(v.stock)])
        ),
      }));

      setStatusMessage({
        type: "success",
        text: editingProduct
          ? `Producto "${savedProduct.name}" actualizado correctamente.`
          : `Producto "${savedProduct.name}" creado correctamente.`,
      });

      closeProductModal();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Error inesperado al guardar el producto."
      );
    } finally {
      setSubmittingForm(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(
          payload.error || "No fue posible eliminar el producto."
        );
      }

      const deletedName = deleteTarget.name;
      setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setStockDrafts((prev) => {
        const next = { ...prev };
        delete next[deleteTarget.id];
        return next;
      });
      setStatusMessage({
        type: "success",
        text: `Producto "${deletedName}" eliminado del catálogo.`,
      });
      closeDeleteModal();
    } catch (error) {
      setStatusMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Error al eliminar el producto.",
      });
      closeDeleteModal();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141720] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold uppercase tracking-wide text-white">
              Catálogo y stock
            </h2>
            <p className="mt-1 text-sm text-white/60">
              {filteredProducts.length} de {products.length}{" "}
              {products.length === 1 ? "producto" : "productos"} en inventario
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="btn-volt inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Nuevo producto</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <label htmlFor="product-search" className="sr-only">
              Buscar productos por nombre, categoría, color o SKU
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, categoría, color o SKU..."
              className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] pl-11 pr-4 text-base text-white placeholder:text-white/40 focus:border-[#C6FF00]"
            />
          </div>

          <div>
            <label htmlFor="product-category-filter" className="sr-only">
              Filtrar por categoría
            </label>
            <select
              id="product-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 text-base text-white focus:border-[#C6FF00]"
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live status feedback */}
      <div role="status" aria-live="polite" className="min-h-[1px]">
        {statusMessage ? (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              statusMessage.type === "success"
                ? "border-[#C6FF00]/40 bg-[#C6FF00]/10 text-[#C6FF00]"
                : "border-rose-500/40 bg-rose-500/10 text-rose-300"
            }`}
          >
            <span>{statusMessage.text}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Cerrar notificación"
              className="rounded-lg p-1 text-current opacity-80 hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Product Cards */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141720] px-6 py-14 text-center">
          <p className="text-base font-semibold text-white">
            No se encontraron productos con los filtros actuales.
          </p>
          <p className="mt-1 text-sm text-white/55">
            Ajusta tu búsqueda o crea un nuevo producto en el catálogo.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProducts.map((product) => {
            const totalUnits = product.variants.reduce(
              (sum, v) => sum + v.stock,
              0
            );
            const productDraft = stockDrafts[product.id] ?? {};
            const isSavingThisStock = savingStockId === product.id;

            return (
              <article
                key={product.id}
                className="rounded-2xl border border-white/10 bg-[#141720] p-5 transition-colors hover:border-white/20 sm:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  {/* Product overview */}
                  <div className="flex gap-4">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#101218]">
                      {product.images[0]?.url ? (
                        <img
                          src={product.images[0].url}
                          alt={product.images[0].alt || product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/30">
                          <ImageIcon className="h-6 w-6" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-xs font-semibold text-white/80">
                          {product.category}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            product.active
                              ? "border-lime-400/35 bg-lime-400/15 text-lime-300"
                              : "border-white/15 bg-white/5 text-white/50"
                          }`}
                        >
                          {product.active ? "Activo" : "Oculto"}
                        </span>
                        {product.featured ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C6FF00]">
                            <Star
                              className="h-3 w-3 fill-current"
                              aria-hidden="true"
                            />
                            Destacado
                          </span>
                        ) : null}
                      </div>

                      <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                        {product.name}
                      </h3>

                      {product.subtitle ? (
                        <p className="text-sm text-white/65">
                          {product.subtitle}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm">
                        <span className="font-bold text-[#C6FF00]">
                          {formatUSD(product.priceCents)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-white/65">
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-white/25"
                            style={{ backgroundColor: product.accentHex }}
                            aria-hidden="true"
                          />
                          {product.colorway}
                        </span>
                        <span className="text-white/55">
                          Total stock:{" "}
                          <strong className="text-white">{totalUnits}</strong>{" "}
                          {totalUnits === 1 ? "unidad" : "unidades"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Product actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#C6FF00]/50 hover:bg-white/10 hover:text-[#C6FF00]"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openDeleteModal(product)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 transition-colors hover:border-rose-400/60 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>

                {/* Quick stock editor per size */}
                <form
                  onSubmit={(e) => handleQuickStockSubmit(e, product)}
                  className="mt-5 border-t border-white/10 pt-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-wrap items-end gap-3">
                      {product.variants.map((variant) => {
                        const inputId = `stock-${product.id}-${variant.size}`;
                        const currentDraft =
                          productDraft[variant.size] ?? String(variant.stock);
                        const numericValue = Number.parseInt(currentDraft, 10);
                        const isLow =
                          !Number.isNaN(numericValue) && numericValue <= 3;

                        return (
                          <div key={variant.id} className="w-24">
                            <label
                              htmlFor={inputId}
                              className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-white/70"
                            >
                              <span>Talla {variant.size}</span>
                              {isLow ? (
                                <span className="text-[10px] text-amber-300">
                                  Bajo
                                </span>
                              ) : null}
                            </label>
                            <input
                              id={inputId}
                              type="number"
                              min={0}
                              max={9999}
                              step={1}
                              value={currentDraft}
                              onChange={(e) =>
                                handleQuickStockChange(
                                  product.id,
                                  variant.size,
                                  e.target.value
                                )
                              }
                              className={`min-h-[48px] w-full rounded-xl border bg-[#101218] px-3 text-base font-semibold text-white ${
                                isLow
                                  ? "border-amber-500/45 focus:border-amber-400"
                                  : "border-white/12 focus:border-[#C6FF00]"
                              }`}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingThisStock}
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#C6FF00]/45 bg-[#C6FF00]/12 px-4 py-2.5 text-sm font-semibold text-[#C6FF00] transition-colors hover:bg-[#C6FF00] hover:text-[#07080B] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isSavingThisStock ? "Guardando..." : "Guardar stock"}
                      </span>
                    </button>
                  </div>
                </form>
              </article>
            );
          })}
        </div>
      )}

      {/* Native <dialog> for Create / Edit Product */}
      <dialog
        ref={productDialogRef}
        aria-labelledby="product-modal-title"
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
          setFormError(null);
        }}
        onClick={(e) => {
          if (e.target === productDialogRef.current) {
            closeProductModal();
          }
        }}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#141720] p-0 text-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#101218] px-6 py-4">
          <h2
            id="product-modal-title"
            className="font-display text-2xl font-extrabold uppercase tracking-wide text-white"
          >
            {editingProduct ? "Editar producto" : "Nuevo producto"}
          </h2>
          <button
            type="button"
            onClick={closeProductModal}
            aria-label="Cerrar ventana"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleProductFormSubmit} className="space-y-5 p-6">
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="prod-name"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Nombre del producto
              </label>
              <input
                id="prod-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={formState.name}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Ej. Zapatillas AeroPulse Carbon Pro"
                className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 text-base text-white placeholder:text-white/35"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="prod-subtitle"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Subtítulo técnico
              </label>
              <input
                id="prod-subtitle"
                type="text"
                maxLength={180}
                value={formState.subtitle}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    subtitle: e.target.value,
                  }))
                }
                placeholder="Ej. Placa de carbono reactiva y malla ultraligera"
                className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 text-base text-white placeholder:text-white/35"
              />
            </div>

            <div>
              <label
                htmlFor="prod-category"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Categoría
              </label>
              <select
                id="prod-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    category: e.target.value as (typeof CATEGORIES)[number],
                  }))
                }
                className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 text-base text-white"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-price"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Precio (USD)
              </label>
              <input
                id="prod-price"
                type="number"
                required
                min="1"
                step="0.01"
                inputMode="decimal"
                value={formState.priceUsd}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    priceUsd: e.target.value,
                  }))
                }
                placeholder="129.99"
                className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 text-base text-white placeholder:text-white/35"
              />
            </div>

            <div>
              <label
                htmlFor="prod-colorway"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Colorway
              </label>
              <input
                id="prod-colorway"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={formState.colorway}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    colorway: e.target.value,
                  }))
                }
                placeholder="Obsidiana / Volt"
                className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 text-base text-white placeholder:text-white/35"
              />
            </div>

            <div>
              <label
                htmlFor="prod-accent"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Color de acento (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="prod-accent"
                  type="text"
                  required
                  pattern="^#[0-9A-Fa-f]{6}$"
                  value={formState.accentHex}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      accentHex: e.target.value,
                    }))
                  }
                  placeholder="#C6FF00"
                  className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 font-mono text-base text-white"
                />
                <span
                  className="h-12 w-12 shrink-0 rounded-xl border border-white/20"
                  style={{ backgroundColor: formState.accentHex }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, accentHex: hex }))
                    }
                    aria-label={`Seleccionar acento ${hex}`}
                    className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${
                      formState.accentHex.toUpperCase() === hex
                        ? "border-white ring-2 ring-[#C6FF00]"
                        : "border-white/25"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="prod-description"
                className="mb-1.5 block text-sm font-semibold text-white/85"
              >
                Descripción
              </label>
              <textarea
                id="prod-description"
                required
                minLength={10}
                maxLength={2000}
                rows={3}
                value={formState.description}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe materiales, ajuste, tecnología textil y uso recomendado..."
                className="min-h-[96px] w-full rounded-xl border border-white/12 bg-[#101218] px-4 py-3 text-base text-white placeholder:text-white/35"
              />
            </div>

            {/* Visibility flags */}
            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label
                htmlFor="prod-active"
                className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-white/90"
              >
                <input
                  id="prod-active"
                  type="checkbox"
                  checked={formState.active}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      active: e.target.checked,
                    }))
                  }
                  className="h-5 w-5 rounded border-white/25 bg-[#101218] accent-[#C6FF00]"
                />
                <span>Activo en tienda</span>
              </label>

              <label
                htmlFor="prod-featured"
                className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-white/90"
              >
                <input
                  id="prod-featured"
                  type="checkbox"
                  checked={formState.featured}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      featured: e.target.checked,
                    }))
                  }
                  className="h-5 w-5 rounded border-white/25 bg-[#101218] accent-[#C6FF00]"
                />
                <span>Producto destacado</span>
              </label>
            </div>
          </div>

          {/* Image section */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#101218] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#07080B]">
                {formState.imageUrl ? (
                  <img
                    src={formState.imageUrl}
                    alt={formState.imageAlt || "Vista previa del producto"}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <label
                    htmlFor="prod-image-url"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/75"
                  >
                    URL de imagen principal
                  </label>
                  <input
                    id="prod-image-url"
                    type="text"
                    required
                    value={formState.imageUrl}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="/images/products/carbon-running-sneakers.jpg"
                    className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3.5 text-base text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-image-alt"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/75"
                  >
                    Texto alternativo (accesibilidad)
                  </label>
                  <input
                    id="prod-image-alt"
                    type="text"
                    value={formState.imageAlt}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        imageAlt: e.target.value,
                      }))
                    }
                    placeholder="Se completa con el nombre si queda vacío"
                    className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3.5 text-base text-white placeholder:text-white/35"
                  />
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/60">
                Selección rápida de estudio local
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {STUDIO_IMAGE_PRESETS.map((preset) => {
                  const selected = formState.imageUrl === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          imageUrl: preset.url,
                          imageAlt: prev.imageAlt || preset.label,
                        }))
                      }
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                        selected
                          ? "border-[#C6FF00] bg-[#C6FF00]/15 text-[#C6FF00]"
                          : "border-white/10 bg-[#141720] text-white/75 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt=""
                        aria-hidden="true"
                        className="h-7 w-7 shrink-0 rounded object-cover"
                      />
                      <span className="truncate">{preset.label}</span>
                      {selected ? (
                        <Check
                          className="ml-auto h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dynamic variants (sizes & stock) */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#101218] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Tallas y stock
                </h3>
                <p className="text-xs text-white/55">
                  Configura las tallas disponibles y sus unidades en inventario
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariantRow}
                disabled={formState.variants.length >= SIZES.length}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C6FF00]/40 bg-[#C6FF00]/10 px-3 py-1.5 text-xs font-semibold text-[#C6FF00] transition-colors hover:bg-[#C6FF00] hover:text-[#07080B] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Agregar talla</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {formState.variants.map((row, index) => (
                <div
                  key={row.key}
                  className="grid grid-cols-[1fr_1fr_auto] items-end gap-3"
                >
                  <div>
                    <label
                      htmlFor={`variant-size-${row.key}`}
                      className="mb-1 block text-xs font-semibold text-white/70"
                    >
                      Talla #{index + 1}
                    </label>
                    <select
                      id={`variant-size-${row.key}`}
                      value={row.size}
                      onChange={(e) =>
                        handleVariantRowChange(row.key, "size", e.target.value)
                      }
                      className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3 text-base text-white"
                    >
                      {SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`variant-stock-${row.key}`}
                      className="mb-1 block text-xs font-semibold text-white/70"
                    >
                      Stock
                    </label>
                    <input
                      id={`variant-stock-${row.key}`}
                      type="number"
                      min={0}
                      max={9999}
                      step={1}
                      required
                      value={row.stock}
                      onChange={(e) =>
                        handleVariantRowChange(row.key, "stock", e.target.value)
                      }
                      className="min-h-[48px] w-full rounded-xl border border-white/12 bg-[#141720] px-3 text-base text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveVariantRow(row.key)}
                    disabled={formState.variants.length <= 1}
                    aria-label={`Quitar talla ${row.size}`}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-300 transition-colors hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeProductModal}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submittingForm}
              className="btn-volt inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm"
            >
              <span>
                {submittingForm
                  ? "Guardando..."
                  : editingProduct
                  ? "Guardar cambios"
                  : "Crear producto"}
              </span>
            </button>
          </div>
        </form>
      </dialog>

      {/* Native <dialog> for Destructive Delete Confirmation */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-modal-title"
        onClose={() => setDeleteTarget(null)}
        onClick={(e) => {
          if (e.target === deleteDialogRef.current) {
            closeDeleteModal();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-rose-500/30 bg-[#141720] p-6 text-white shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="delete-modal-title"
              className="font-display text-2xl font-extrabold uppercase tracking-wide text-white"
            >
              Eliminar producto
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              ¿Deseas eliminar{" "}
              <strong className="text-white">{deleteTarget?.name}</strong> del
              catálogo? Esta acción eliminará sus variantes e imágenes de forma
              permanente. Los pedidos históricos conservarán su registro.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={closeDeleteModal}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirmDelete}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-rose-500 bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? "Eliminando..." : "Eliminar producto"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
