import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { updateStoreConfigSchema } from "@/modules/settings/schemas";
import {
  getStoreConfig,
  resetStoreConfigToTemplate,
  updateStoreConfig,
} from "@/modules/settings/service";

export const dynamic = "force-dynamic";

async function requireAdmin() {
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
  return null;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const config = await getStoreConfig();
  return NextResponse.json({ config });
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = updateStoreConfigSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Datos de configuración inválidos.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const config = await updateStoreConfig(parsed.data);
    revalidatePath("/", "layout");

    return NextResponse.json({ config });
  } catch (error) {
    console.error("[api/admin/settings PATCH]", error);
    return NextResponse.json(
      { error: "No pudimos guardar la configuración de la tienda." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
    };

    if (body.action !== "reset-template") {
      return NextResponse.json(
        { error: "Acción no reconocida." },
        { status: 400 }
      );
    }

    const config = await resetStoreConfigToTemplate();
    revalidatePath("/", "layout");

    return NextResponse.json({ config });
  } catch (error) {
    console.error("[api/admin/settings POST]", error);
    return NextResponse.json(
      { error: "No pudimos restaurar los valores originales del template." },
      { status: 500 }
    );
  }
}
