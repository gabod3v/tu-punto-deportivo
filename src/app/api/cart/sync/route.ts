import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const syncSchema = z.object({
  variantIds: z.array(z.string().min(1)).max(50),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = syncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ variants: {} }, { status: 400 });
    }

    const variants = await prisma.varianteProducto.findMany({
      where: { id: { in: parsed.data.variantIds } },
      include: {
        producto: {
          include: {
            imagenes: { orderBy: { orden: "asc" }, take: 1 },
          },
        },
      },
    });

    const map: Record<
      string,
      {
        stock: number;
        priceCents: number;
        active: boolean;
        productName: string;
        productSlug: string;
        imageUrl: string;
        size: string;
      }
    > = {};

    for (const v of variants) {
      map[v.id] = {
        stock: v.stock,
        priceCents: v.producto.precioCentavos,
        active: v.producto.activo,
        productName: v.producto.nombre,
        productSlug: v.producto.slug,
        imageUrl: v.producto.imagenes[0]?.url ?? "",
        size: v.talla,
      };
    }

    return NextResponse.json({ variants: map });
  } catch (error) {
    console.error("[api/cart/sync POST]", error);
    return NextResponse.json(
      { error: "No pudimos sincronizar el stock del carrito." },
      { status: 500 }
    );
  }
}
