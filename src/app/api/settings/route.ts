import { NextResponse } from "next/server";
import { getStoreConfig } from "@/modules/settings/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getStoreConfig();
  return NextResponse.json({ config });
}
