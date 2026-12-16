import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getFilteredProducts,
  getProductBySlug,
} from "@/modules/catalog/queries";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.active) {
    return {
      title: "Producto no encontrado",
    };
  }

  return {
    title: `${product.brand.name} ${product.name}`,
    description: product.subtitle || product.description.slice(0, 155),
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.active) {
    notFound();
  }

  const [sameCategory, sameBrand] = await Promise.all([
    getFilteredProducts({
      category: product.category,
      sort: "featured",
    }),
    getFilteredProducts({
      brand: product.brand.slug,
      sort: "featured",
    }),
  ]);

  const seenIds = new Set<string>([product.id]);
  const relatedProducts = [];

  for (const candidate of [...sameCategory, ...sameBrand]) {
    if (seenIds.has(candidate.id)) continue;
    seenIds.add(candidate.id);
    relatedProducts.push(candidate);
    if (relatedProducts.length >= 4) break;
  }

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
