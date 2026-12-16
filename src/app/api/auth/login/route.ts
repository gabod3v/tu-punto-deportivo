import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  setSessionCookie,
  type UserRole,
} from "@/lib/auth";
import { loginSchema } from "@/modules/auth/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Credenciales inválidas." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const user = await prisma.usuario.findUnique({ where: { correo: email } });

    if (!user) {
      return NextResponse.json(
        { error: "Correo o contraseña incorrectos." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.claveHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Correo o contraseña incorrectos." },
        { status: 401 }
      );
    }

    const role: UserRole = user.rol === "ADMIN" ? "ADMIN" : "CUSTOMER";

    await setSessionCookie({
      userId: user.id,
      email: user.correo,
      name: user.nombre,
      role,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.nombre,
        email: user.correo,
        role,
      },
    });
  } catch (error) {
    console.error("[api/auth/login]", error);
    return NextResponse.json(
      { error: "Error al iniciar sesión. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
