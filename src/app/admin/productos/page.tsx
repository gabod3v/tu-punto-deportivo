import { prisma } from "@/lib/prisma";
import { mapProduct } from "@/modules/db/mappers";
import {
  ProductManager,
  type AdminProduct,
} from "@/components/admin/ProductManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const rawProducts = await prisma.producto.findMany({
    include: {
      imagenes: { orderBy: { orden: "asc" } },
      variantes: { orderBy: { id: "asc" } },
    },
    orderBy: { creadoEn: "desc" },
  });

  const serializedProducts: AdminProduct[] = rawProducts
    .map(mapProduct)
    .map((product) => ({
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
