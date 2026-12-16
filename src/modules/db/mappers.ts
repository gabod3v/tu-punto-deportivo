import type {
  Cupon,
  ImagenProducto,
  ItemPedido,
  Marca,
  Pedido,
  Producto,
  Usuario,
  VarianteProducto,
} from "@prisma/client";
import type { CouponRecord } from "@/modules/coupons/rules";

export interface MappedBrand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  featured: boolean;
  order: number;
  productCount?: number;
}

export interface MappedProductBrand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
}

export interface MappedProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface MappedProductVariant {
  id: string;
  productId: string;
  size: string;
  stock: number;
  sku: string;
}

export interface MappedProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  subcategory: string;
  brand: MappedProductBrand;
  priceCents: number;
  colorway: string;
  accentHex: string;
  featured: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  images: MappedProductImage[];
  variants: MappedProductVariant[];
}

export interface MappedOrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  productSlug: string;
  productImage: string;
  size: string;
  unitPriceCents: number;
  quantity: number;
}

export interface MappedOrderUser {
  id: string;
  name: string;
  email: string;
}

export interface MappedOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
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
  createdAt: Date;
  updatedAt: Date;
  items: MappedOrderItem[];
  user?: MappedOrderUser | null;
}

type ProductoConRelaciones = Producto & {
  marca: Marca;
  imagenes: ImagenProducto[];
  variantes: VarianteProducto[];
};

type MarcaConConteo = Marca & {
  _count?: {
    productos: number;
  };
};

type PedidoConRelaciones = Pedido & {
  items: ItemPedido[];
  usuario?: Pick<Usuario, "id" | "nombre" | "correo"> | null;
};

export function mapBrand(m: MarcaConConteo): MappedBrand {
  return {
    id: m.id,
    slug: m.slug,
    name: m.nombre,
    tagline: m.lema,
    featured: m.destacada,
    order: m.orden,
    ...(m._count ? { productCount: m._count.productos } : {}),
  };
}

export function mapProduct(p: ProductoConRelaciones): MappedProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.nombre,
    subtitle: p.subtitulo,
    description: p.descripcion,
    category: p.categoria,
    subcategory: p.subcategoria,
    brand: {
      id: p.marca.id,
      slug: p.marca.slug,
      name: p.marca.nombre,
      tagline: p.marca.lema,
    },
    priceCents: p.precioCentavos,
    colorway: p.color,
    accentHex: p.colorAcento,
    featured: p.destacado,
    active: p.activo,
    createdAt: p.creadoEn,
    updatedAt: p.actualizadoEn,
    images: p.imagenes.map((img) => ({
      id: img.id,
      productId: img.productoId,
      url: img.url,
      alt: img.textoAlt,
      sortOrder: img.orden,
    })),
    variants: p.variantes.map((v) => ({
      id: v.id,
      productId: v.productoId,
      size: v.talla,
      stock: v.stock,
      sku: v.sku,
    })),
  };
}

export function mapCoupon(c: Cupon): CouponRecord {
  return {
    code: c.codigo,
    description: c.descripcion,
    type: c.tipo === "ENVIO_GRATIS" ? "FREE_SHIPPING" : "PERCENTAGE",
    value: c.valor,
    minSubtotalCents: c.subtotalMinimoCentavos,
    active: c.activo,
  };
}

export function mapOrderItem(i: ItemPedido): MappedOrderItem {
  return {
    id: i.id,
    orderId: i.pedidoId,
    productId: i.productoId,
    variantId: i.varianteId,
    productName: i.nombreProducto,
    productSlug: i.slugProducto,
    productImage: i.imagenProducto,
    size: i.talla,
    unitPriceCents: i.precioUnitarioCentavos,
    quantity: i.cantidad,
  };
}

export function mapOrder(o: PedidoConRelaciones): MappedOrder {
  const mapped: MappedOrder = {
    id: o.id,
    orderNumber: o.numeroPedido,
    userId: o.usuarioId,
    status: o.estado,
    subtotalCents: o.subtotalCentavos,
    discountCents: o.descuentoCentavos,
    shippingCents: o.envioCentavos,
    totalCents: o.totalCentavos,
    couponCode: o.codigoCupon,
    customerName: o.nombreCliente,
    customerEmail: o.correoCliente,
    customerPhone: o.telefonoCliente,
    shippingAddress: o.direccionEnvio,
    shippingCity: o.ciudadEnvio,
    shippingPostal: o.codigoPostalEnvio,
    shippingCountry: o.paisEnvio,
    notes: o.notas,
    createdAt: o.creadoEn,
    updatedAt: o.actualizadoEn,
    items: o.items.map(mapOrderItem),
  };

  if ("usuario" in o) {
    mapped.user = o.usuario
      ? {
          id: o.usuario.id,
          name: o.usuario.nombre,
          email: o.usuario.correo,
        }
      : null;
  }

  return mapped;
}
