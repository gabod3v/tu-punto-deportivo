import { prisma } from "@/lib/prisma";
import { mapProduct, type MappedProduct } from "@/modules/db/mappers";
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

export async function getFilteredProducts(
  filters: CatalogFilters = {}
): Promise<MappedProduct[]> {
  const where: Prisma.ProductoWhereInput = {
    activo: true,
  };

  if (filters.category && filters.category !== "Todas") {
    where.categoria = filters.category;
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
      include: {
        imagenes: { orderBy: { orden: "asc" } },
        variantes: { orderBy: { id: "asc" } },
      },
      orderBy,
    });
    return allMatching
      .filter((p) => {
        const hay =
          `${p.nombre} ${p.subtitulo} ${p.descripcion} ${p.categoria} ${p.color}`
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        return hay.includes(needle);
      })
      .map(mapProduct);
  }

  const products = await prisma.producto.findMany({
    where,
    include: {
      imagenes: { orderBy: { orden: "asc" } },
      variantes: { orderBy: { id: "asc" } },
    },
    orderBy,
  });

  return products.map(mapProduct);
}

export async function getProductBySlug(
  slug: string
): Promise<MappedProduct | null> {
  const product = await prisma.producto.findUnique({
    where: { slug },
    include: {
      imagenes: { orderBy: { orden: "asc" } },
      variantes: { orderBy: { id: "asc" } },
    },
  });

  return product ? mapProduct(product) : null;
}
