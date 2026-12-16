import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { updateProductSchema } from "@/modules/admin/schemas";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Datos de edición inválidos.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    const data = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: data.name ?? existing.name,
          subtitle: data.subtitle ?? existing.subtitle,
          description: data.description ?? existing.description,
          category: data.category ?? existing.category,
          priceCents: data.priceCents ?? existing.priceCents,
          colorway: data.colorway ?? existing.colorway,
          accentHex: data.accentHex ?? existing.accentHex,
          featured: data.featured ?? existing.featured,
          active: data.active ?? existing.active,
        },
      });

      if (data.variants) {
        const incomingSizes = new Set(
          data.variants.map((v) => v.size.toUpperCase())
        );

        // Delete removed sizes
        for (const oldVariant of existing.variants) {
          if (!incomingSizes.has(oldVariant.size.toUpperCase())) {
            await tx.productVariant.delete({ where: { id: oldVariant.id } });
          }
        }

        const skuPrefix = existing.slug
          .replace(/[^a-z0-9]/g, "")
          .toUpperCase()
          .slice(0, 6);

        // Upsert variants by (productId, size)
        for (const v of data.variants) {
          const normalizedSize = v.size.toUpperCase();
          await tx.productVariant.upsert({
            where: {
              productId_size: {
                productId: id,
                size: normalizedSize,
              },
            },
            update: {
              stock: v.stock,
            },
            create: {
              productId: id,
              size: normalizedSize,
              stock: v.stock,
              sku:
                v.sku ||
                `TPD-${skuPrefix}-${normalizedSize}-${Math.floor(
                  100 + Math.random() * 900
                )}`,
            },
          });
        }
      }

      if (data.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: data.images.map((img, index) => ({
            productId: id,
            url: img.url,
            alt: img.alt,
            sortOrder: img.sortOrder ?? index,
          })),
        });
      }

      return tx.product.findUnique({
        where: { id },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { id: "asc" } },
        },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("[api/admin/products/[id] PATCH]", error);
    return NextResponse.json(
      { error: "No pudimos actualizar el producto." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("[api/admin/products/[id] DELETE]", error);
    return NextResponse.json(
      { error: "No pudimos eliminar el producto." },
      { status: 500 }
    );
  }
}
