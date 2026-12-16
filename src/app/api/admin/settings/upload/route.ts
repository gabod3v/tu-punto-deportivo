import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

const DANGEROUS_SVG_PATTERN =
  /<script|javascript:|onload\s*=|onerror\s*=|<foreignobject/i;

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

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const formData = await request.formData();
    const entry = formData.get("file");

    if (!(entry instanceof File) || entry.size === 0) {
      return NextResponse.json(
        { error: "Selecciona un archivo de imagen válido." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME_TO_EXT[entry.type];
    if (!ext) {
      return NextResponse.json(
        {
          error:
            "Formato no permitido. Usa PNG, JPG, WEBP o SVG (máximo 2 MB).",
        },
        { status: 400 }
      );
    }

    if (entry.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "El archivo supera el tamaño máximo permitido de 2 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await entry.arrayBuffer());

    if (entry.type === "image/svg+xml") {
      const svgText = buffer.toString("utf8");
      if (!/<svg[\s>]/i.test(svgText)) {
        return NextResponse.json(
          { error: "El archivo SVG no contiene una etiqueta <svg> válida." },
          { status: 400 }
        );
      }
      if (DANGEROUS_SVG_PATTERN.test(svgText)) {
        return NextResponse.json(
          {
            error:
              "El archivo SVG fue rechazado por seguridad (contiene scripts o atributos ejecutables no permitidos).",
          },
          { status: 400 }
        );
      }
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const rand = randomBytes(4).toString("hex");
    const filename = `brand-${Date.now()}-${rand}.${ext}`;
    const targetPath = path.join(uploadsDir, filename);

    await writeFile(targetPath, buffer);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/settings/upload POST]", error);
    return NextResponse.json(
      { error: "No pudimos subir la imagen seleccionada." },
      { status: 500 }
    );
  }
}
