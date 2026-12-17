import {
  getAllBrandsWithCount,
  getFilteredProducts,
} from "@/modules/catalog/queries";
import { getStoreConfig } from "@/modules/settings/service";
import { HeroShowcase } from "@/components/landing/HeroShowcase";
import { BrandStrip } from "@/components/landing/BrandStrip";
import {
  DisciplineShowcase,
  FeaturedCampaignGrid,
} from "@/components/landing/EditorialHighlights";
import {
  HorizontalGallery,
  type GalleryProduct,
} from "@/components/landing/HorizontalGallery";
import { PinnedGarmentStage } from "@/components/landing/PinnedGarmentStage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allProducts, brands, storeConfig] = await Promise.all([
    getFilteredProducts({ sort: "featured" }),
    getAllBrandsWithCount(),
    getStoreConfig(),
  ]);

  const featuredProducts = allProducts.filter((product) => product.featured);
  const showcaseSource =
    featuredProducts.length >= 4 ? featuredProducts : allProducts;

  const galleryProducts: GalleryProduct[] = showcaseSource.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle,
    category: product.category,
    subcategory: product.subcategory,
    brandName: product.brand.name,
    brandSlug: product.brand.slug,
    priceCents: product.priceCents,
    colorway: product.colorway,
    accentHex: product.accentHex,
    imageUrl: product.images[0]?.url ?? "/images/hero/aeropulse-volt.jpg",
    imageAlt: product.images[0]?.alt ?? product.name,
    secondaryImageUrl: product.images[1]?.url,
    featured: product.featured,
    totalStock: product.variants.reduce((sum, v) => sum + v.stock, 0),
  }));

  const categoryCounts: Record<string, number> = {};
  for (const product of allProducts) {
    categoryCounts[product.category] =
      (categoryCounts[product.category] ?? 0) + 1;
    categoryCounts[product.subcategory] =
      (categoryCounts[product.subcategory] ?? 0) + 1;
  }

  return (
    <>
      <HeroShowcase config={storeConfig} />
      <BrandStrip brands={brands} />
      <FeaturedCampaignGrid />
      <HorizontalGallery products={galleryProducts} />
      <PinnedGarmentStage />
      <DisciplineShowcase categoryCounts={categoryCounts} />
    </>
  );
}
