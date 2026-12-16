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
    title: product.name,
    description: product.subtitle || product.description.slice(0, 155),
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.active) {
    notFound();
  }

  const sameCategory = await getFilteredProducts({
    category: product.category,
    sort: "featured",
  });

  const relatedProducts = sameCategory
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
