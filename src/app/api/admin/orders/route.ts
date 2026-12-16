import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { mapOrder } from "@/modules/db/mappers";

export async function GET() {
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

  const orders = await prisma.pedido.findMany({
    include: {
      items: true,
      usuario: { select: { id: true, nombre: true, correo: true } },
    },
    orderBy: { creadoEn: "desc" },
  });

  return NextResponse.json({ orders: orders.map(mapOrder) });
}
