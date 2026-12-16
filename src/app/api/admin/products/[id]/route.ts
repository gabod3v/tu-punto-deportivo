import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { mapProduct } from "@/modules/db/mappers";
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

    const existing = await prisma.producto.findUnique({
      where: { id },
      include: { variantes: true, imagenes: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    const data = parsed.data;

    if (data.brandId) {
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
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.producto.update({
        where: { id },
        data: {
          nombre: data.name ?? existing.nombre,
          subtitulo: data.subtitle ?? existing.subtitulo,
          descripcion: data.description ?? existing.descripcion,
          marcaId: data.brandId ?? existing.marcaId,
          categoria: data.category ?? existing.categoria,
          subcategoria: data.subcategory ?? existing.subcategoria,
          precioCentavos: data.priceCents ?? existing.precioCentavos,
          color: data.colorway ?? existing.color,
          colorAcento: data.accentHex ?? existing.colorAcento,
          destacado: data.featured ?? existing.destacado,
          activo: data.active ?? existing.activo,
        },
      });

      if (data.variants) {
        const incomingSizes = new Set(
          data.variants.map((v) => v.size.toUpperCase())
        );

        // Delete removed sizes
        for (const oldVariant of existing.variantes) {
          if (!incomingSizes.has(oldVariant.talla.toUpperCase())) {
            await tx.varianteProducto.delete({ where: { id: oldVariant.id } });
          }
        }

        const skuPrefix = existing.slug
          .replace(/[^a-z0-9]/g, "")
          .toUpperCase()
          .slice(0, 6);

        // Upsert variants by (productoId, talla)
        for (const v of data.variants) {
          const normalizedSize = v.size.toUpperCase();
          await tx.varianteProducto.upsert({
            where: {
              productoId_talla: {
                productoId: id,
                talla: normalizedSize,
              },
            },
            update: {
              stock: v.stock,
            },
            create: {
              productoId: id,
              talla: normalizedSize,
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
        await tx.imagenProducto.deleteMany({ where: { productoId: id } });
        await tx.imagenProducto.createMany({
          data: data.images.map((img, index) => ({
            productoId: id,
            url: img.url,
            textoAlt: img.alt,
            orden: img.sortOrder ?? index,
          })),
        });
      }

      return tx.producto.findUnique({
        where: { id },
        include: {
          marca: true,
          imagenes: { orderBy: { orden: "asc" } },
          variantes: { orderBy: { id: "asc" } },
        },
      });
    });

    return NextResponse.json({
      product: updated ? mapProduct(updated) : null,
    });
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
    const existing = await prisma.producto.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    await prisma.producto.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("[api/admin/products/[id] DELETE]", error);
    return NextResponse.json(
      { error: "No pudimos eliminar el producto." },
      { status: 500 }
    );
  }
}
