import { prisma } from "@/lib/prisma";
import {
  ProductManager,
  type AdminProduct,
} from "@/components/admin/ProductManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { id: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const serializedProducts: AdminProduct[] = products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle,
    description: product.description,
    category: product.category,
    priceCents: product.priceCents,
    colorway: product.colorway,
    accentHex: product.accentHex,
    featured: product.featured,
    active: product.active,
    images: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      alt: img.alt,
      sortOrder: img.sortOrder,
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      stock: variant.stock,
      sku: variant.sku,
    })),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  }));

  return <ProductManager initialProducts={serializedProducts} />;
}
