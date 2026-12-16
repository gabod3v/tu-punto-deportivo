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

    const variants = await prisma.productVariant.findMany({
      where: { id: { in: parsed.data.variantIds } },
      include: {
        product: {
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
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
        priceCents: v.product.priceCents,
        active: v.product.active,
        productName: v.product.name,
        productSlug: v.product.slug,
        imageUrl: v.product.images[0]?.url ?? "",
        size: v.size,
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
