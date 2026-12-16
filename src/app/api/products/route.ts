import { NextRequest, NextResponse } from "next/server";
import { getFilteredProducts } from "@/modules/catalog/queries";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q") ?? undefined;
    const brand = sp.get("brand") ?? undefined;
    const category = sp.get("category") ?? undefined;
    const subcategory = sp.get("subcategory") ?? undefined;
    const size = sp.get("size") ?? undefined;
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const sort = sp.get("sort") ?? undefined;
    const featured = sp.get("featured") === "true" ? true : undefined;

    const minPrice =
      minPriceRaw !== null && minPriceRaw !== ""
        ? Number(minPriceRaw)
        : undefined;
    const maxPrice =
      maxPriceRaw !== null && maxPriceRaw !== ""
        ? Number(maxPriceRaw)
        : undefined;

    const products = await getFilteredProducts({
      q,
      brand,
      category,
      subcategory,
      size,
      minPrice,
      maxPrice,
      sort,
      featured,
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("[api/products GET]", error);
    return NextResponse.json(
      { error: "No pudimos cargar el catálogo." },
      { status: 500 }
    );
  }
}
