import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export interface CatalogFilters {
  q?: string;
  category?: string;
  size?: string;
  minPrice?: number; // dollars
  maxPrice?: number; // dollars
  sort?: string;
  featured?: boolean;
}

export async function getFilteredProducts(filters: CatalogFilters = {}) {
  const where: Prisma.ProductWhereInput = {
    active: true,
  };

  if (filters.category && filters.category !== "Todas") {
    where.category = filters.category;
  }

  if (filters.featured) {
    where.featured = true;
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.priceCents = {};
    if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
      where.priceCents.gte = Math.round(filters.minPrice * 100);
    }
    if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
      where.priceCents.lte = Math.round(filters.maxPrice * 100);
    }
  }

  if (filters.size && filters.size !== "Todas") {
    where.variants = {
      some: {
        size: filters.size,
        stock: { gt: 0 },
      },
    };
  }

  if (filters.q && filters.q.trim().length > 0) {
    const term = filters.q.trim();
    where.OR = [
      { name: { contains: term } },
      { subtitle: { contains: term } },
      { description: { contains: term } },
      { category: { contains: term } },
      { colorway: { contains: term } },
    ];
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (filters.sort === "price-asc") {
    orderBy = { priceCents: "asc" };
  } else if (filters.sort === "price-desc") {
    orderBy = { priceCents: "desc" };
  } else if (filters.sort === "featured") {
    orderBy = { featured: "desc" };
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { id: "asc" } },
    },
    orderBy,
  });

  // Case-insensitive refinement in JS for SQLite unicode/accent friendliness if q was provided
  if (filters.q && filters.q.trim().length > 0) {
    const needle = filters.q
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const allMatching = await prisma.product.findMany({
      where: {
        ...where,
        OR: undefined,
      },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { id: "asc" } },
      },
      orderBy,
    });
    return allMatching.filter((p) => {
      const hay = `${p.name} ${p.subtitle} ${p.description} ${p.category} ${p.colorway}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return hay.includes(needle);
    });
  }

  return products;
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { id: "asc" } },
    },
  });
}
