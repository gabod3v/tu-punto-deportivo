import { prisma } from "@/lib/prisma";
import {
  mapBrand,
  mapProduct,
  type MappedBrand,
  type MappedProduct,
} from "@/modules/db/mappers";
import { Prisma } from "@prisma/client";

export interface CatalogFilters {
  q?: string;
  brand?: string; // brand slug
  category?: string;
  subcategory?: string;
  size?: string;
  minPrice?: number; // dollars
  maxPrice?: number; // dollars
  sort?: string;
  featured?: boolean;
}

const PRODUCT_INCLUDE = {
  marca: true,
  imagenes: { orderBy: { orden: "asc" as const } },
  variantes: { orderBy: { id: "asc" as const } },
};

export async function getFilteredProducts(
  filters: CatalogFilters = {}
): Promise<MappedProduct[]> {
  const where: Prisma.ProductoWhereInput = {
    activo: true,
  };

  if (filters.brand && filters.brand !== "Todas") {
    where.marca = { slug: filters.brand };
  }

  if (filters.category && filters.category !== "Todas") {
    where.categoria = filters.category;
  }

  if (filters.subcategory && filters.subcategory !== "Todas") {
    where.subcategoria = filters.subcategory;
  }

  if (filters.featured) {
    where.destacado = true;
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.precioCentavos = {};
    if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
      where.precioCentavos.gte = Math.round(filters.minPrice * 100);
    }
    if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
      where.precioCentavos.lte = Math.round(filters.maxPrice * 100);
    }
  }

  if (filters.size && filters.size !== "Todas") {
    where.variantes = {
      some: {
        talla: filters.size,
        stock: { gt: 0 },
      },
    };
  }

  let orderBy: Prisma.ProductoOrderByWithRelationInput = { creadoEn: "desc" };
  if (filters.sort === "price-asc") {
    orderBy = { precioCentavos: "asc" };
  } else if (filters.sort === "price-desc") {
    orderBy = { precioCentavos: "desc" };
  } else if (filters.sort === "featured") {
    orderBy = { destacado: "desc" };
  }

  // Case-insensitive refinement in JS for SQLite unicode/accent friendliness if q was provided
  if (filters.q && filters.q.trim().length > 0) {
    const needle = filters.q
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const allMatching = await prisma.producto.findMany({
      where,
      include: PRODUCT_INCLUDE,
      orderBy,
    });
    return allMatching
      .filter((p) => {
        const hay =
          `${p.nombre} ${p.subtitulo} ${p.descripcion} ${p.categoria} ${p.subcategoria} ${p.marca.nombre} ${p.color}`
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        return hay.includes(needle);
      })
      .map(mapProduct);
  }

  const products = await prisma.producto.findMany({
    where,
    include: PRODUCT_INCLUDE,
    orderBy,
  });

  return products.map(mapProduct);
}

export async function getProductBySlug(
  slug: string
): Promise<MappedProduct | null> {
  const product = await prisma.producto.findUnique({
    where: { slug },
    include: PRODUCT_INCLUDE,
  });

  return product ? mapProduct(product) : null;
}

export async function getAllBrandsWithCount(): Promise<MappedBrand[]> {
  const brands = await prisma.marca.findMany({
    include: {
      _count: {
        select: {
          productos: { where: { activo: true } },
        },
      },
    },
    orderBy: { orden: "asc" },
  });

  return brands.map(mapBrand);
}
