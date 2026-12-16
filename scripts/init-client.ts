import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  ACCENT_PRESETS,
  DARK_BASE_HEX,
  getContrastWithDarkBase,
  MIN_DARK_CONTRAST,
  parseHexRgb,
} from "../src/modules/settings/accents";

interface CliFlags {
  nombre?: string;
  corto?: string;
  eslogan?: string;
  acento?: string;
  "correo-soporte"?: string;
  "admin-email"?: string;
  "admin-pass"?: string;
  "admin-nombre"?: string;
  yes: boolean;
}

const BASE_BRANDS = [
  {
    slug: "nike",
    nombre: "Nike",
    lema: "Innovación de alto rendimiento",
    destacada: true,
    orden: 1,
  },
  {
    slug: "adidas",
    nombre: "Adidas",
    lema: "Ingeniería deportiva global",
    destacada: true,
    orden: 2,
  },
  {
    slug: "puma",
    nombre: "Puma",
    lema: "Velocidad y diseño atlético",
    destacada: true,
    orden: 3,
  },
  {
    slug: "under-armour",
    nombre: "Under Armour",
    lema: "Compresión y control térmico",
    destacada: true,
    orden: 4,
  },
  {
    slug: "new-balance",
    nombre: "New Balance",
    lema: "Precisión y confort técnico",
    destacada: true,
    orden: 5,
  },
  {
    slug: "on-cloud",
    nombre: "On Cloud",
    lema: "Amortiguación suiza CloudTec",
    destacada: true,
    orden: 6,
  },
] as const;

function parseArgs(argv: string[]): CliFlags {
  const flags: CliFlags = { yes: false };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;

    if (token === "--yes" || token === "--y") {
      flags.yes = true;
      continue;
    }

    const eqIdx = token.indexOf("=");
    let key: string;
    const parts: string[] = [];

    if (eqIdx !== -1) {
      key = token.slice(2, eqIdx).trim();
      const firstPart = token.slice(eqIdx + 1).trim();
      if (firstPart) parts.push(firstPart);
    } else {
      key = token.slice(2).trim();
    }

    while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
      parts.push(argv[i + 1].trim());
      i += 1;
    }

    if (parts.length === 0) continue;
    const value = parts.join(" ").replace(/^["']|["']$/g, "").trim();

    if (
      key === "nombre" ||
      key === "corto" ||
      key === "eslogan" ||
      key === "acento" ||
      key === "correo-soporte" ||
      key === "admin-email" ||
      key === "admin-pass" ||
      key === "admin-nombre"
    ) {
      flags[key] = value;
    }
  }

  return flags;
}

function deriveShortName(storeName: string): string {
  const words = storeName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const candidate = words.slice(0, 2).join(" ").toUpperCase();
  return (candidate || "MI TIENDA").slice(0, 24);
}

function slugifyDomain(text: string): string {
  const clean = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
  return clean || "mitienda";
}

function ensureDatabaseSchema() {
  const root = process.cwd();
  const envPath = path.resolve(root, ".env");
  const envExamplePath = path.resolve(root, ".env.example");

  if (!existsSync(envPath) && existsSync(envExamplePath)) {
    copyFileSync(envExamplePath, envPath);
    console.log("[client:init] Archivo .env creado desde .env.example");
  }

  const env = {
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
  };

  console.log("[client:init] Verificando esquema SQLite con Prisma...");
  execSync("npx prisma db push --skip-generate", {
    cwd: root,
    env,
    stdio: "inherit",
  });
}

async function askWithDefault(
  rl: ReturnType<typeof createInterface>,
  label: string,
  defaultValue: string
): Promise<string> {
  const answer = await rl.question(`${label} [${defaultValue}]: `);
  const trimmed = answer.trim();
  return trimmed || defaultValue;
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  const nonInteractive = Boolean(flags.yes || flags.nombre);

  let storeName: string;
  let shortName: string;
  let tagline: string;
  let accentColor: string;
  let adminEmail: string;
  let adminPass: string;
  let adminName: string;
  let supportEmail: string;

  if (nonInteractive) {
    storeName = (flags.nombre || "Nueva Tienda Deportiva").trim();
    shortName = (flags.corto || deriveShortName(storeName))
      .trim()
      .slice(0, 24);
    tagline = (flags.eslogan || "Tienda Multimarca").trim();
    accentColor = (flags.acento || "#FFFFFF").trim().toUpperCase();

    const domainSlug = slugifyDomain(storeName);
    adminEmail = (
      flags["admin-email"] || `admin@${domainSlug}.test`
    )
      .trim()
      .toLowerCase();
    const emailDomain = adminEmail.split("@")[1] || `${domainSlug}.test`;
    supportEmail = (
      flags["correo-soporte"] || `soporte@${emailDomain}`
    )
      .trim()
      .toLowerCase();
    adminPass = (flags["admin-pass"] || "admin12345").trim();
    adminName = (
      flags["admin-nombre"] || `Admin ${storeName}`
    ).trim();
  } else {
    const rl = createInterface({ input, output });
    try {
      console.log(
        "\n=== Asistente White-Label · Inicialización de Nuevo Cliente ==="
      );
      console.log(
        "Base oscura bloqueada (#080808 / #111111) · Moneda USD · Catálogo limpio\n"
      );

      storeName = await askWithDefault(
        rl,
        "1. Nombre comercial de la tienda",
        flags.nombre || "Zona Sport Pro"
      );
      shortName = (
        await askWithDefault(
          rl,
          "2. Nombre corto para cabecera (máx. 24 caracteres)",
          flags.corto || deriveShortName(storeName)
        )
      ).slice(0, 24);
      tagline = await askWithDefault(
        rl,
        "3. Eslogan comercial",
        flags.eslogan || "Multimarca Oficial"
      );

      console.log("\nPresets de color de acento aprobados (WCAG ≥ 4.5:1):");
      for (const preset of ACCENT_PRESETS) {
        console.log(
          `  • ${preset.hex} — ${preset.name} (${getContrastWithDarkBase(
            preset.hex
          ).toFixed(2)}:1)`
        );
      }

      while (true) {
        const candidate = (
          await askWithDefault(
            rl,
            "4. Color de acento hexadecimal (#RRGGBB)",
            flags.acento || "#FFFFFF"
          )
        ).toUpperCase();

        if (!parseHexRgb(candidate)) {
          console.log(
            "   [!] Formato inválido. Usa un código de 6 dígitos como #38BDF8."
          );
          continue;
        }
        const ratio = getContrastWithDarkBase(candidate);
        if (ratio < MIN_DARK_CONTRAST) {
          console.log(
            `   [!] Contraste insuficiente (${ratio.toFixed(
              2
            )}:1 sobre ${DARK_BASE_HEX}). El mínimo requerido es 4.5:1.`
          );
          continue;
        }
        accentColor = candidate;
        break;
      }

      const domainSlug = slugifyDomain(storeName);
      adminEmail = (
        await askWithDefault(
          rl,
          "5. Correo del administrador",
          flags["admin-email"] || `admin@${domainSlug}.test`
        )
      ).toLowerCase();

      const emailDomain = adminEmail.split("@")[1] || `${domainSlug}.test`;
      adminPass = await askWithDefault(
        rl,
        "6. Contraseña del administrador (mín. 6 caracteres)",
        flags["admin-pass"] || "admin12345"
      );
      adminName = await askWithDefault(
        rl,
        "7. Nombre del administrador",
        flags["admin-nombre"] || `Admin ${storeName}`
      );
      supportEmail = (
        await askWithDefault(
          rl,
          "8. Correo público de soporte",
          flags["correo-soporte"] || `soporte@${emailDomain}`
        )
      ).toLowerCase();
    } finally {
      rl.close();
    }
  }

  // Strict validation (for non-interactive & interactive alike)
  if (!parseHexRgb(accentColor)) {
    console.error(
      `[client:init] Error: El color "${accentColor}" no es un código hexadecimal válido (#RRGGBB).`
    );
    process.exit(1);
  }

  const contrastRatio = getContrastWithDarkBase(accentColor);
  if (contrastRatio < MIN_DARK_CONTRAST) {
    console.error(
      `[client:init] Error: El color ${accentColor} tiene contraste ${contrastRatio.toFixed(
        2
      )}:1 sobre ${DARK_BASE_HEX} (mínimo obligatorio 4.5:1).`
    );
    console.error(
      `Presets sugeridos: ${ACCENT_PRESETS.map(
        (p) => `${p.name} (${p.hex})`
      ).join(", ")}`
    );
    process.exit(1);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    console.error(
      `[client:init] Error: El correo de administrador "${adminEmail}" no es válido.`
    );
    process.exit(1);
  }

  if (adminPass.length < 6) {
    console.error(
      "[client:init] Error: La contraseña del administrador debe tener al menos 6 caracteres."
    );
    process.exit(1);
  }

  ensureDatabaseSchema();

  const prisma = new PrismaClient();
  try {
    // 1. Limpiar catálogo y pedidos de demostración
    await prisma.itemPedido.deleteMany({});
    await prisma.pedido.deleteMany({});
    await prisma.imagenProducto.deleteMany({});
    await prisma.varianteProducto.deleteMany({});
    await prisma.producto.deleteMany({});
    await prisma.usuario.deleteMany({
      where: { correo: "cliente@orbita.test" },
    });

    // 2. Asegurar las 6 marcas deportivas base
    for (const brand of BASE_BRANDS) {
      await prisma.marca.upsert({
        where: { slug: brand.slug },
        update: {
          nombre: brand.nombre,
          lema: brand.lema,
          destacada: brand.destacada,
          orden: brand.orden,
        },
        create: {
          slug: brand.slug,
          nombre: brand.nombre,
          lema: brand.lema,
          destacada: brand.destacada,
          orden: brand.orden,
        },
      });
    }

    // 3. Asegurar cupones promocionales base
    await prisma.cupon.upsert({
      where: { codigo: "BIENVENIDA10" },
      update: {
        descripcion: "10% de descuento en tu compra",
        tipo: "PORCENTAJE",
        valor: 10,
        subtotalMinimoCentavos: 0,
        activo: true,
      },
      create: {
        codigo: "BIENVENIDA10",
        descripcion: "10% de descuento en tu compra",
        tipo: "PORCENTAJE",
        valor: 10,
        subtotalMinimoCentavos: 0,
        activo: true,
      },
    });

    await prisma.cupon.upsert({
      where: { codigo: "ENVIOGRATIS" },
      update: {
        descripcion: "Envío gratis en compras superiores a $100 USD",
        tipo: "ENVIO_GRATIS",
        valor: 0,
        subtotalMinimoCentavos: 10000,
        activo: true,
      },
      create: {
        codigo: "ENVIOGRATIS",
        descripcion: "Envío gratis en compras superiores a $100 USD",
        tipo: "ENVIO_GRATIS",
        valor: 0,
        subtotalMinimoCentavos: 10000,
        activo: true,
      },
    });

    // 4. Guardar configuración white-label de la tienda
    const footerDescription = `${storeName} — ${tagline}. Curaduría oficial de indumentaria técnica, calzado y equipamiento deportivo con stock real por talla.`;
    const heroEyebrow = `${shortName.toUpperCase()} · ${tagline.toUpperCase()}`.slice(
      0,
      90
    );
    const heroTitle = `${storeName.toUpperCase()}. RENDIMIENTO OFICIAL.`.slice(
      0,
      120
    );
    const heroSubtitle = `Colección deportiva multimarca en ${storeName}: Nike, Adidas, On Cloud, Puma, Under Armour y New Balance.`;

    await prisma.configuracionTienda.upsert({
      where: { id: "principal" },
      update: {
        nombreTienda: storeName,
        nombreCorto: shortName,
        eslogan: tagline,
        descripcionPie: footerDescription,
        logoUrl: "",
        colorAcento: accentColor,
        heroEtiqueta: heroEyebrow,
        heroTitulo: heroTitle,
        heroSubtitulo: heroSubtitle,
        heroImagenUrl: "/images/campaigns/hero-main.jpg",
        whatsappContacto: "",
        instagramUrl: "",
        correoSoporte: supportEmail,
      },
      create: {
        id: "principal",
        nombreTienda: storeName,
        nombreCorto: shortName,
        eslogan: tagline,
        descripcionPie: footerDescription,
        logoUrl: "",
        colorAcento: accentColor,
        heroEtiqueta: heroEyebrow,
        heroTitulo: heroTitle,
        heroSubtitulo: heroSubtitle,
        heroImagenUrl: "/images/campaigns/hero-main.jpg",
        whatsappContacto: "",
        instagramUrl: "",
        correoSoporte: supportEmail,
      },
    });

    // 5. Configurar cuenta de administrador del cliente y remover admin demo si cambió el correo
    const passwordHash = await bcrypt.hash(adminPass, 10);
    await prisma.usuario.upsert({
      where: { correo: adminEmail },
      update: {
        nombre: adminName,
        claveHash: passwordHash,
        rol: "ADMIN",
      },
      create: {
        nombre: adminName,
        correo: adminEmail,
        claveHash: passwordHash,
        rol: "ADMIN",
      },
    });

    if (adminEmail !== "admin@orbita.test") {
      await prisma.usuario.deleteMany({
        where: { correo: "admin@orbita.test" },
      });
    }

    const [brandsCount, productsCount, ordersCount] = await Promise.all([
      prisma.marca.count(),
      prisma.producto.count(),
      prisma.pedido.count(),
    ]);

    const divider =
      "══════════════════════════════════════════════════════════════════";
    console.log(`\n${divider}`);
    console.log("  TIENDA WHITE-LABEL INICIALIZADA CORRECTAMENTE");
    console.log(divider);
    console.log(`  Tienda          : ${storeName} (${shortName})`);
    console.log(`  Eslogan         : ${tagline}`);
    console.log(
      `  Color de acento : ${accentColor} (Contraste ${contrastRatio.toFixed(
        2
      )}:1 sobre ${DARK_BASE_HEX} · WCAG AA)`
    );
    console.log(
      `  Estado inicial  : ${productsCount} productos · ${ordersCount} pedidos · ${brandsCount} marcas listas`
    );
    console.log("──────────────────────────────────────────────────────────────────");
    console.log("  Tienda pública  : http://localhost:3000");
    console.log("  Panel Apariencia: http://localhost:3000/admin/apariencia");
    console.log("  Panel Productos : http://localhost:3000/admin/productos");
    console.log("──────────────────────────────────────────────────────────────────");
    console.log(`  Admin Correo    : ${adminEmail}`);
    console.log(`  Admin Clave     : ${adminPass}`);
    console.log(`${divider}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("[client:init] Error durante la inicialización:", error);
  process.exit(1);
});
