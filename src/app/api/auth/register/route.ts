import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/modules/auth/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Datos de registro inválidos.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.usuario.findUnique({
      where: { correo: email },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con ese correo electrónico." },
        { status: 409 }
      );
    }

    const claveHash = await hashPassword(password);
    const user = await prisma.usuario.create({
      data: {
        nombre: name,
        correo: email,
        claveHash,
        rol: "CLIENTE",
      },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.correo,
      name: user.nombre,
      role: "CUSTOMER",
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.nombre,
          email: user.correo,
          role: "CUSTOMER",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/auth/register]", error);
    return NextResponse.json(
      { error: "No pudimos completar tu registro. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
