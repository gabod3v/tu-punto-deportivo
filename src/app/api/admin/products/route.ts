import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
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

  const products = await prisma.product.findMany({
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { id: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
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
    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    let finalSlug = baseSlug || `producto-${Date.now()}`;

    const slugConflict = await prisma.product.findUnique({
      where: { slug: finalSlug },
    });
    if (slugConflict) {
      finalSlug = `${finalSlug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const skuPrefix = finalSlug
      .replace(/[^a-z0-9]/g, "")
      .toUpperCase()
      .slice(0, 6);

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: finalSlug,
        subtitle: data.subtitle,
        description: data.description,
        category: data.category,
        priceCents: data.priceCents,
        colorway: data.colorway,
        accentHex: data.accentHex,
        featured: data.featured,
        active: data.active,
        images: {
          create: data.images.map((img, index) => ({
            url: img.url,
            alt: img.alt,
            sortOrder: img.sortOrder ?? index,
          })),
        },
        variants: {
          create: data.variants.map((v) => ({
            size: v.size.toUpperCase(),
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
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { id: "asc" } },
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/products POST]", error);
    return NextResponse.json(
      { error: "No pudimos crear el producto." },
      { status: 500 }
    );
  }
}
