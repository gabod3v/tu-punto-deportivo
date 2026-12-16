import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("[seed] Iniciando carga de datos de Tu Punto Deportivo...");

  const clientHash = await bcrypt.hash("cliente1234", 10);
  const adminHash = await bcrypt.hash("admin1234", 10);

  const clientUser = await prisma.user.upsert({
    where: { email: "cliente@orbita.test" },
    update: {
      name: "Camila Morales",
      passwordHash: clientHash,
      role: "CUSTOMER",
    },
    create: {
      name: "Camila Morales",
      email: "cliente@orbita.test",
      passwordHash: clientHash,
      role: "CUSTOMER",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@orbita.test" },
    update: {
      name: "Administrador Órbita",
      passwordHash: adminHash,
      role: "ADMIN",
    },
    create: {
      name: "Administrador Órbita",
      email: "admin@orbita.test",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  // Coupons
  await prisma.coupon.upsert({
    where: { code: "BIENVENIDA10" },
    update: {
      description: "10% de descuento en tu compra",
      type: "PERCENTAGE",
      value: 10,
      minSubtotalCents: 0,
      active: true,
    },
    create: {
      code: "BIENVENIDA10",
      description: "10% de descuento en tu compra",
      type: "PERCENTAGE",
      value: 10,
      minSubtotalCents: 0,
      active: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "ENVIOGRATIS" },
    update: {
      description: "Envío gratis en compras superiores a $100 USD",
      type: "FREE_SHIPPING",
      value: 0,
      minSubtotalCents: 10000,
      active: true,
    },
    create: {
      code: "ENVIOGRATIS",
      description: "Envío gratis en compras superiores a $100 USD",
      type: "FREE_SHIPPING",
      value: 0,
      minSubtotalCents: 10000,
      active: true,
    },
  });

  const productsSeed = [
    {
      slug: "chaqueta-aeropulse-pro-shell",
      name: "AeroPulse Pro Shell",
      subtitle: "Membrana impermeable 3 capas · Ultraligera 240g",
      description:
        "Nuestra prenda insignia diseñada para entrenamientos nocturnos y clima extremo. Tejido ripstop sellado con ventilación láser dorsal, cremallera estanca reflectante y corte ergonómico de alta movilidad.",
      category: "Outdoor",
      priceCents: 18900,
      colorway: "Obsidiana / Volt",
      accentHex: "#C6FF00",
      featured: true,
      images: [
        {
          url: "/images/hero/aeropulse-volt.jpg",
          alt: "Chaqueta AeroPulse Pro Shell vista frontal Obsidiana Volt",
          sortOrder: 0,
        },
        {
          url: "/images/hero/aeropulse-crimson.jpg",
          alt: "Chaqueta AeroPulse Pro Shell perfil técnico Carmesí",
          sortOrder: 1,
        },
        {
          url: "/images/hero/aeropulse-cobalt.jpg",
          alt: "Chaqueta AeroPulse Pro Shell vista dorsal Cobalto Glacial",
          sortOrder: 2,
        },
      ],
      variants: [
        { size: "XS", stock: 3, sku: "TPD-AP-XS" },
        { size: "S", stock: 7, sku: "TPD-AP-S" },
        { size: "M", stock: 12, sku: "TPD-AP-M" },
        { size: "L", stock: 5, sku: "TPD-AP-L" },
        { size: "XL", stock: 0, sku: "TPD-AP-XL" },
      ],
    },
    {
      slug: "zapatillas-carbon-stride",
      name: "Carbon Stride V3",
      subtitle: "Placa de carbono integral · Retorno de energía 86%",
      description:
        "Zapatillas de competición para asfalto con espuma reactiva de doble densidad y placa de fibra de carbono completa. Ajuste tipo calcetín ultraligero para bajar tus marcas en 10K, media y maratón.",
      category: "Running",
      priceCents: 21500,
      colorway: "Carbón / Volt Eléctrico",
      accentHex: "#C6FF00",
      featured: true,
      images: [
        {
          url: "/images/products/carbon-running-sneakers.jpg",
          alt: "Zapatillas Carbon Stride V3 vista tres cuartos",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "S", stock: 4, sku: "TPD-CS-S" },
        { size: "M", stock: 9, sku: "TPD-CS-M" },
        { size: "L", stock: 6, sku: "TPD-CS-L" },
        { size: "XL", stock: 2, sku: "TPD-CS-XL" },
      ],
    },
    {
      slug: "camiseta-compresion-apex",
      name: "Camiseta Compresión Apex",
      subtitle: "Secado ultrarrápido · Malla geométrica transpirable",
      description:
        "Primera capa de compresión graduada que estabiliza el tren superior durante sesiones intensas de fuerza o HIIT. Paneles microperforados bajo brazos y espalda con costuras planas antirozaduras.",
      category: "Training",
      priceCents: 5800,
      colorway: "Grafito / Detalle Volt",
      accentHex: "#C6FF00",
      featured: true,
      images: [
        {
          url: "/images/products/compression-tshirt.jpg",
          alt: "Camiseta Compresión Apex en grafito oscuro",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "XS", stock: 6, sku: "TPD-CA-XS" },
        { size: "S", stock: 14, sku: "TPD-CA-S" },
        { size: "M", stock: 18, sku: "TPD-CA-M" },
        { size: "L", stock: 11, sku: "TPD-CA-L" },
        { size: "XL", stock: 4, sku: "TPD-CA-XL" },
      ],
    },
    {
      slug: "shorts-running-velox",
      name: "Shorts Running Velox 5\"",
      subtitle: "Tejido featherweight · Bolsillo trasero con cremallera",
      description:
        "Shorts técnicos de corte split con forro interior transpirable, ribetes reflectantes 360° y bolsillo posterior seguro para geles o teléfono sin rebote durante el ritmo rápido.",
      category: "Running",
      priceCents: 4900,
      colorway: "Negro Mate / Plata",
      accentHex: "#38BDF8",
      featured: true,
      images: [
        {
          url: "/images/products/running-shorts.jpg",
          alt: "Shorts Running Velox con detalles reflectantes",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "XS", stock: 5, sku: "TPD-SV-XS" },
        { size: "S", stock: 10, sku: "TPD-SV-S" },
        { size: "M", stock: 15, sku: "TPD-SV-M" },
        { size: "L", stock: 8, sku: "TPD-SV-L" },
        { size: "XL", stock: 3, sku: "TPD-SV-XL" },
      ],
    },
    {
      slug: "jogger-kinetic-tech",
      name: "Jogger Kinetic Tech Fleece",
      subtitle: "Rodillas articuladas · Bolsillos termosellados",
      description:
        "Pantalón técnico cónico con tejido fleece térmico estructurado que conserva el calor sin añadir peso. Ideal para calentamiento en frío, recuperación post-entreno o uso urbano deportivo.",
      category: "Training",
      priceCents: 9600,
      colorway: "Obsidiana Mate",
      accentHex: "#C6FF00",
      featured: true,
      images: [
        {
          url: "/images/products/tech-fleece-joggers.jpg",
          alt: "Jogger Kinetic Tech Fleece negro mate",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "XS", stock: 0, sku: "TPD-JK-XS" },
        { size: "S", stock: 8, sku: "TPD-JK-S" },
        { size: "M", stock: 13, sku: "TPD-JK-M" },
        { size: "L", stock: 9, sku: "TPD-JK-L" },
        { size: "XL", stock: 5, sku: "TPD-JK-XL" },
      ],
    },
    {
      slug: "hoodie-termico-obsidian",
      name: "Hoodie Térmico Obsidian",
      subtitle: "Algodón técnico 420gsm · Silueta arquitectónica",
      description:
        "Sudadera estructurada de alto gramaje con interior cepillado térmico, capucha de doble capa y bolsillo canguro oculto con cremallera interior para llaves y auriculares.",
      category: "Training",
      priceCents: 11800,
      colorway: "Grafito Profundo",
      accentHex: "#F43F5E",
      featured: true,
      images: [
        {
          url: "/images/products/thermal-training-hoodie.jpg",
          alt: "Hoodie Térmico Obsidian grafito oscuro",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "S", stock: 6, sku: "TPD-HO-S" },
        { size: "M", stock: 10, sku: "TPD-HO-M" },
        { size: "L", stock: 7, sku: "TPD-HO-L" },
        { size: "XL", stock: 3, sku: "TPD-HO-XL" },
      ],
    },
    {
      slug: "cortavientos-trail-horizon",
      name: "Cortavientos Trail Horizon",
      subtitle: "Empacable en su bolsillo · Repelente al agua DWR",
      description:
        "Protección compacta frente a viento y lluvia fina en montaña. Incorpora capucha ajustable compatible con gorra de trail, puños elásticos sellados y ventilación activa en espalda.",
      category: "Outdoor",
      priceCents: 14800,
      colorway: "Oliva Táctico / Negro",
      accentHex: "#C6FF00",
      featured: true,
      images: [
        {
          url: "/images/products/trail-windbreaker.jpg",
          alt: "Cortavientos Trail Horizon en oliva oscuro y negro",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "S", stock: 5, sku: "TPD-CT-S" },
        { size: "M", stock: 9, sku: "TPD-CT-M" },
        { size: "L", stock: 4, sku: "TPD-CT-L" },
        { size: "XL", stock: 2, sku: "TPD-CT-XL" },
      ],
    },
    {
      slug: "top-seamless-cobalt",
      name: "Top Seamless Cobalt Pro",
      subtitle: "Espalda perforada láser · Sin costuras",
      description:
        "Camiseta sin mangas de tejido circular seamless que elimina cualquier fricción en tiradas largas. Microventilación posterior cortada a láser para máxima evaporación térmica.",
      category: "Running",
      priceCents: 4400,
      colorway: "Azul Cobalto / Obsidiana",
      accentHex: "#38BDF8",
      featured: false,
      images: [
        {
          url: "/images/products/seamless-sports-tank.jpg",
          alt: "Top Seamless Cobalt Pro espalda perforada láser",
          sortOrder: 0,
        },
      ],
      variants: [
        { size: "XS", stock: 9, sku: "TPD-TC-XS" },
        { size: "S", stock: 12, sku: "TPD-TC-S" },
        { size: "M", stock: 11, sku: "TPD-TC-M" },
        { size: "L", stock: 6, sku: "TPD-TC-L" },
      ],
    },
    {
      slug: "mochila-duffel-tactica",
      name: "Duffel Impermeable Apex 38L",
      subtitle: "Nylon balístico 900D · Compartimento ventilado calzado",
      description:
        "Bolso deportivo convertible a mochila fabricado en nylon balístico TPU resistente al agua. Incluye compartimento independiente para zapatillas, funda acolchada para portátil de 16\" y herrajes metálicos mate.",
      category: "Accesorios",
      priceCents: 8800,
      colorway: "Negro Balístico",
      accentHex: "#C6FF00",
      featured: false,
      images: [
        {
          url: "/images/products/waterproof-gym-duffel.jpg",
          alt: "Duffel Impermeable Apex 38L negro balístico",
          sortOrder: 0,
        },
      ],
      variants: [{ size: "UNICA", stock: 14, sku: "TPD-DF-UNICA" }],
    },
  ];

  for (const p of productsSeed) {
    const existing = await prisma.product.findUnique({
      where: { slug: p.slug },
    });

    if (!existing) {
      await prisma.product.create({
        data: {
          slug: p.slug,
          name: p.name,
          subtitle: p.subtitle,
          description: p.description,
          category: p.category,
          priceCents: p.priceCents,
          colorway: p.colorway,
          accentHex: p.accentHex,
          featured: p.featured,
          active: true,
          images: { create: p.images },
          variants: { create: p.variants },
        },
      });
    }
  }

  // Sample historical orders for cliente@orbita.test so account history & admin panel have rich initial data
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const aeroProduct = await prisma.product.findUnique({
      where: { slug: "chaqueta-aeropulse-pro-shell" },
      include: { variants: true, images: true },
    });
    const apexShirt = await prisma.product.findUnique({
      where: { slug: "camiseta-compresion-apex" },
      include: { variants: true, images: true },
    });
    const shortsProduct = await prisma.product.findUnique({
      where: { slug: "shorts-running-velox" },
      include: { variants: true, images: true },
    });

    if (aeroProduct && apexShirt && shortsProduct) {
      const aeroM = aeroProduct.variants.find((v) => v.size === "M");
      const apexS = apexShirt.variants.find((v) => v.size === "S");
      const shortsS = shortsProduct.variants.find((v) => v.size === "S");

      await prisma.order.create({
        data: {
          orderNumber: "TPD-2026-1001",
          userId: clientUser.id,
          status: "entregado",
          subtotalCents: 18900,
          discountCents: 0,
          shippingCents: 0,
          totalCents: 18900,
          couponCode: "ENVIOGRATIS",
          customerName: "Camila Morales",
          customerEmail: "cliente@orbita.test",
          customerPhone: "+54 11 4820-9100",
          shippingAddress: "Av. Libertador 4420, Piso 5B",
          shippingCity: "Buenos Aires",
          shippingPostal: "C1426",
          shippingCountry: "Argentina",
          notes: "Dejar en portería si no respondo el timbre.",
          items: {
            create: [
              {
                productId: aeroProduct.id,
                variantId: aeroM?.id,
                productName: aeroProduct.name,
                productSlug: aeroProduct.slug,
                productImage: aeroProduct.images[0]?.url ?? "",
                size: "M",
                unitPriceCents: aeroProduct.priceCents,
                quantity: 1,
              },
            ],
          },
        },
      });

      await prisma.order.create({
        data: {
          orderNumber: "TPD-2026-1002",
          userId: clientUser.id,
          status: "enviado",
          subtotalCents: 10700,
          discountCents: 1070,
          shippingCents: 1200,
          totalCents: 10830,
          couponCode: "BIENVENIDA10",
          customerName: "Camila Morales",
          customerEmail: "cliente@orbita.test",
          customerPhone: "+54 11 4820-9100",
          shippingAddress: "Av. Libertador 4420, Piso 5B",
          shippingCity: "Buenos Aires",
          shippingPostal: "C1426",
          shippingCountry: "Argentina",
          notes: "",
          items: {
            create: [
              {
                productId: apexShirt.id,
                variantId: apexS?.id,
                productName: apexShirt.name,
                productSlug: apexShirt.slug,
                productImage: apexShirt.images[0]?.url ?? "",
                size: "S",
                unitPriceCents: apexShirt.priceCents,
                quantity: 1,
              },
              {
                productId: shortsProduct.id,
                variantId: shortsS?.id,
                productName: shortsProduct.name,
                productSlug: shortsProduct.slug,
                productImage: shortsProduct.images[0]?.url ?? "",
                size: "S",
                unitPriceCents: shortsProduct.priceCents,
                quantity: 1,
              },
            ],
          },
        },
      });
    }
  }

  console.log("[seed] Datos iniciales listos.");
}

main()
  .catch((err) => {
    console.error("[seed] Error cargando datos:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
