import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mapOrder } from "@/modules/db/mappers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const order = await prisma.pedido.findUnique({
      where: { numeroPedido: orderNumber },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pedido no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: mapOrder(order) });
  } catch (error) {
    console.error("[api/orders/[orderNumber] GET]", error);
    return NextResponse.json(
      { error: "No pudimos obtener los datos del pedido." },
      { status: 500 }
    );
  }
}
