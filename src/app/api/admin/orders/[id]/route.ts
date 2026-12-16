import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { mapOrder } from "@/modules/db/mappers";
import { updateOrderStatusSchema } from "@/modules/orders/schemas";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateOrderStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Estado inválido." },
        { status: 400 }
      );
    }

    const existing = await prisma.pedido.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Pedido no encontrado." },
        { status: 404 }
      );
    }

    const order = await prisma.pedido.update({
      where: { id },
      data: { estado: parsed.data.status },
      include: { items: true },
    });

    return NextResponse.json({ order: mapOrder(order) });
  } catch (error) {
    console.error("[api/admin/orders/[id] PATCH]", error);
    return NextResponse.json(
      { error: "No pudimos actualizar el estado del pedido." },
      { status: 500 }
    );
  }
}
