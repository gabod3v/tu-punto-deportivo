import { NextResponse } from "next/server";
import { getAllBrandsWithCount } from "@/modules/catalog/queries";

export async function GET() {
  try {
    const brands = await getAllBrandsWithCount();
    return NextResponse.json({ brands });
  } catch (error) {
    console.error("[api/brands GET]", error);
    return NextResponse.json(
      { error: "No pudimos cargar las marcas." },
      { status: 500 }
    );
  }
}
