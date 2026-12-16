import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { mapProduct } from "@/modules/db/mappers";
import { createProductSchema, slugify } from "@/modules/admin/schemas";

async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Autenticación requerida." },
      { status: 401 }
    );
  }
  if (session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Acceso restringido a administradores." },
      { status: 403 }
    );
  }
  return null;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const products = await prisma.producto.findMany({
    include: {
      marca: true,
      imagenes: { orderBy: { orden: "asc" } },
      variantes: { orderBy: { id: "asc" } },
    },
    orderBy: { creadoEn: "desc" },
  });

  return NextResponse.json({ products: products.map(mapProduct) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Datos de producto inválidos.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const brandExists = await prisma.marca.findUnique({
      where: { id: data.brandId },
      select: { id: true },
    });
    if (!brandExists) {
      return NextResponse.json(
        { error: "La marca seleccionada no existe." },
        { status: 400 }
      );
    }

    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    let finalSlug = baseSlug || `producto-${Date.now()}`;

    const slugConflict = await prisma.producto.findUnique({
      where: { slug: finalSlug },
    });
    if (slugConflict) {
      finalSlug = `${finalSlug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const skuPrefix = finalSlug
      .replace(/[^a-z0-9]/g, "")
      .toUpperCase()
      .slice(0, 6);

    const product = await prisma.producto.create({
      data: {
        nombre: data.name,
        slug: finalSlug,
        subtitulo: data.subtitle,
        descripcion: data.description,
        marcaId: data.brandId,
        categoria: data.category,
        subcategoria: data.subcategory,
        precioCentavos: data.priceCents,
        color: data.colorway,
        colorAcento: data.accentHex,
        destacado: data.featured,
        activo: data.active,
        imagenes: {
          create: data.images.map((img, index) => ({
            url: img.url,
            textoAlt: img.alt,
            orden: img.sortOrder ?? index,
          })),
        },
        variantes: {
          create: data.variants.map((v) => ({
            talla: v.size.toUpperCase(),
            stock: v.stock,
            sku:
              v.sku ||
              `TPD-${skuPrefix}-${v.size.toUpperCase()}-${Math.floor(
                100 + Math.random() * 900
              )}`,
          })),
        },
      },
      include: {
        marca: true,
        imagenes: { orderBy: { orden: "asc" } },
        variantes: { orderBy: { id: "asc" } },
      },
    });

    return NextResponse.json({ product: mapProduct(product) }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/products POST]", error);
    return NextResponse.json(
      { error: "No pudimos crear el producto." },
      { status: 500 }
    );
  }
}
