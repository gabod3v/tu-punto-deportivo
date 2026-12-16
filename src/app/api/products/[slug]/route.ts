import { NextResponse } from "next/server";
import { getProductBySlug } from "@/modules/catalog/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    if (!product || !product.active) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }
    return NextResponse.json({ product });
  } catch (error) {
    console.error("[api/products/[slug] GET]", error);
    return NextResponse.json(
      { error: "No pudimos obtener el detalle del producto." },
      { status: 500 }
    );
  }
}
