import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { mapOrder } from "@/modules/db/mappers";
import { createOrderSchema } from "@/modules/orders/schemas";
import {
  createAtomicOrder,
  OrderDomainError,
} from "@/modules/orders/service";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para ver tu historial de pedidos." },
      { status: 401 }
    );
  }

  const orders = await prisma.pedido.findMany({
    where: { usuarioId: session.userId },
    include: { items: true },
    orderBy: { creadoEn: "desc" },
  });

  return NextResponse.json({ orders: orders.map(mapOrder) });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Verifica los datos del formulario de envío.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const session = await getSession();
    const order = await createAtomicOrder(parsed.data, session?.userId ?? null);

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderDomainError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("[api/orders POST]", error);
    return NextResponse.json(
      { error: "No pudimos procesar tu pedido. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
