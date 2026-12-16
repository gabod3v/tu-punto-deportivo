import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("[seed] Iniciando carga de datos de Tu Punto Deportivo...");

  const clientHash = await bcrypt.hash("cliente1234", 10);
  const adminHash = await bcrypt.hash("admin1234", 10);

  const clientUser = await prisma.usuario.upsert({
    where: { correo: "cliente@orbita.test" },
    update: {
      nombre: "Camila Morales",
      claveHash: clientHash,
      rol: "CLIENTE",
    },
    create: {
      nombre: "Camila Morales",
      correo: "cliente@orbita.test",
      claveHash: clientHash,
      rol: "CLIENTE",
    },
  });

  await prisma.usuario.upsert({
    where: { correo: "admin@orbita.test" },
    update: {
      nombre: "Administrador Órbita",
      claveHash: adminHash,
      rol: "ADMIN",
    },
    create: {
      nombre: "Administrador Órbita",
      correo: "admin@orbita.test",
      claveHash: adminHash,
      rol: "ADMIN",
    },
  });

  // Cupones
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

  const productosSeed = [
    {
      slug: "chaqueta-aeropulse-pro-shell",
      nombre: "AeroPulse Pro Shell",
      subtitulo: "Membrana impermeable 3 capas · Ultraligera 240g",
      descripcion:
        "Nuestra prenda insignia diseñada para entrenamientos nocturnos y clima extremo. Tejido ripstop sellado con ventilación láser dorsal, cremallera estanca reflectante y corte ergonómico de alta movilidad.",
      categoria: "Outdoor",
      precioCentavos: 18900,
      color: "Obsidiana / Volt",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/hero/aeropulse-volt.jpg",
          textoAlt: "Chaqueta AeroPulse Pro Shell vista frontal Obsidiana Volt",
          orden: 0,
        },
        {
          url: "/images/hero/aeropulse-crimson.jpg",
          textoAlt: "Chaqueta AeroPulse Pro Shell perfil técnico Carmesí",
          orden: 1,
        },
        {
          url: "/images/hero/aeropulse-cobalt.jpg",
          textoAlt: "Chaqueta AeroPulse Pro Shell vista dorsal Cobalto Glacial",
          orden: 2,
        },
      ],
      variantes: [
        { talla: "XS", stock: 3, sku: "TPD-AP-XS" },
        { talla: "S", stock: 7, sku: "TPD-AP-S" },
        { talla: "M", stock: 12, sku: "TPD-AP-M" },
        { talla: "L", stock: 5, sku: "TPD-AP-L" },
        { talla: "XL", stock: 0, sku: "TPD-AP-XL" },
      ],
    },
    {
      slug: "zapatillas-carbon-stride",
      nombre: "Carbon Stride V3",
      subtitulo: "Placa de carbono integral · Retorno de energía 86%",
      descripcion:
        "Zapatillas de competición para asfalto con espuma reactiva de doble densidad y placa de fibra de carbono completa. Ajuste tipo calcetín ultraligero para bajar tus marcas en 10K, media y maratón.",
      categoria: "Running",
      precioCentavos: 21500,
      color: "Carbón / Volt Eléctrico",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/carbon-running-sneakers.jpg",
          textoAlt: "Zapatillas Carbon Stride V3 vista tres cuartos",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 4, sku: "TPD-CS-S" },
        { talla: "M", stock: 9, sku: "TPD-CS-M" },
        { talla: "L", stock: 6, sku: "TPD-CS-L" },
        { talla: "XL", stock: 2, sku: "TPD-CS-XL" },
      ],
    },
    {
      slug: "camiseta-compresion-apex",
      nombre: "Camiseta Compresión Apex",
      subtitulo: "Secado ultrarrápido · Malla geométrica transpirable",
      descripcion:
        "Primera capa de compresión graduada que estabiliza el tren superior durante sesiones intensas de fuerza o HIIT. Paneles microperforados bajo brazos y espalda con costuras planas antirozaduras.",
      categoria: "Training",
      precioCentavos: 5800,
      color: "Grafito / Detalle Volt",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/compression-tshirt.jpg",
          textoAlt: "Camiseta Compresión Apex en grafito oscuro",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 6, sku: "TPD-CA-XS" },
        { talla: "S", stock: 14, sku: "TPD-CA-S" },
        { talla: "M", stock: 18, sku: "TPD-CA-M" },
        { talla: "L", stock: 11, sku: "TPD-CA-L" },
        { talla: "XL", stock: 4, sku: "TPD-CA-XL" },
      ],
    },
    {
      slug: "shorts-running-velox",
      nombre: "Shorts Running Velox 5\"",
      subtitulo: "Tejido featherweight · Bolsillo trasero con cremallera",
      descripcion:
        "Shorts técnicos de corte split con forro interior transpirable, ribetes reflectantes 360° y bolsillo posterior seguro para geles o teléfono sin rebote durante el ritmo rápido.",
      categoria: "Running",
      precioCentavos: 4900,
      color: "Negro Mate / Plata",
      colorAcento: "#38BDF8",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/running-shorts.jpg",
          textoAlt: "Shorts Running Velox con detalles reflectantes",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 5, sku: "TPD-SV-XS" },
        { talla: "S", stock: 10, sku: "TPD-SV-S" },
        { talla: "M", stock: 15, sku: "TPD-SV-M" },
        { talla: "L", stock: 8, sku: "TPD-SV-L" },
        { talla: "XL", stock: 3, sku: "TPD-SV-XL" },
      ],
    },
    {
      slug: "jogger-kinetic-tech",
      nombre: "Jogger Kinetic Tech Fleece",
      subtitulo: "Rodillas articuladas · Bolsillos termosellados",
      descripcion:
        "Pantalón técnico cónico con tejido fleece térmico estructurado que conserva el calor sin añadir peso. Ideal para calentamiento en frío, recuperación post-entreno o uso urbano deportivo.",
      categoria: "Training",
      precioCentavos: 9600,
      color: "Obsidiana Mate",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/tech-fleece-joggers.jpg",
          textoAlt: "Jogger Kinetic Tech Fleece negro mate",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 0, sku: "TPD-JK-XS" },
        { talla: "S", stock: 8, sku: "TPD-JK-S" },
        { talla: "M", stock: 13, sku: "TPD-JK-M" },
        { talla: "L", stock: 9, sku: "TPD-JK-L" },
        { talla: "XL", stock: 5, sku: "TPD-JK-XL" },
      ],
    },
    {
      slug: "hoodie-termico-obsidian",
      nombre: "Hoodie Térmico Obsidian",
      subtitulo: "Algodón técnico 420gsm · Silueta arquitectónica",
      descripcion:
        "Sudadera estructurada de alto gramaje con interior cepillado térmico, capucha de doble capa y bolsillo canguro oculto con cremallera interior para llaves y auriculares.",
      categoria: "Training",
      precioCentavos: 11800,
      color: "Grafito Profundo",
      colorAcento: "#F43F5E",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/thermal-training-hoodie.jpg",
          textoAlt: "Hoodie Térmico Obsidian grafito oscuro",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 6, sku: "TPD-HO-S" },
        { talla: "M", stock: 10, sku: "TPD-HO-M" },
        { talla: "L", stock: 7, sku: "TPD-HO-L" },
        { talla: "XL", stock: 3, sku: "TPD-HO-XL" },
      ],
    },
    {
      slug: "cortavientos-trail-horizon",
      nombre: "Cortavientos Trail Horizon",
      subtitulo: "Empacable en su bolsillo · Repelente al agua DWR",
      descripcion:
        "Protección compacta frente a viento y lluvia fina en montaña. Incorpora capucha ajustable compatible con gorra de trail, puños elásticos sellados y ventilación activa en espalda.",
      categoria: "Outdoor",
      precioCentavos: 14800,
      color: "Oliva Táctico / Negro",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/trail-windbreaker.jpg",
          textoAlt: "Cortavientos Trail Horizon en oliva oscuro y negro",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 5, sku: "TPD-CT-S" },
        { talla: "M", stock: 9, sku: "TPD-CT-M" },
        { talla: "L", stock: 4, sku: "TPD-CT-L" },
        { talla: "XL", stock: 2, sku: "TPD-CT-XL" },
      ],
    },
    {
      slug: "top-seamless-cobalt",
      nombre: "Top Seamless Cobalt Pro",
      subtitulo: "Espalda perforada láser · Sin costuras",
      descripcion:
        "Camiseta sin mangas de tejido circular seamless que elimina cualquier fricción en tiradas largas. Microventilación posterior cortada a láser para máxima evaporación térmica.",
      categoria: "Running",
      precioCentavos: 4400,
      color: "Azul Cobalto / Obsidiana",
      colorAcento: "#38BDF8",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/seamless-sports-tank.jpg",
          textoAlt: "Top Seamless Cobalt Pro espalda perforada láser",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 9, sku: "TPD-TC-XS" },
        { talla: "S", stock: 12, sku: "TPD-TC-S" },
        { talla: "M", stock: 11, sku: "TPD-TC-M" },
        { talla: "L", stock: 6, sku: "TPD-TC-L" },
      ],
    },
    {
      slug: "mochila-duffel-tactica",
      nombre: "Duffel Impermeable Apex 38L",
      subtitulo: "Nylon balístico 900D · Compartimento ventilado calzado",
      descripcion:
        "Bolso deportivo convertible a mochila fabricado en nylon balístico TPU resistente al agua. Incluye compartimento independiente para zapatillas, funda acolchada para portátil de 16\" y herrajes metálicos mate.",
      categoria: "Accesorios",
      precioCentavos: 8800,
      color: "Negro Balístico",
      colorAcento: "#C6FF00",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/waterproof-gym-duffel.jpg",
          textoAlt: "Duffel Impermeable Apex 38L negro balístico",
          orden: 0,
        },
      ],
      variantes: [{ talla: "UNICA", stock: 14, sku: "TPD-DF-UNICA" }],
    },
  ];

  for (const p of productosSeed) {
    const existing = await prisma.producto.findUnique({
      where: { slug: p.slug },
    });

    if (!existing) {
      await prisma.producto.create({
        data: {
          slug: p.slug,
          nombre: p.nombre,
          subtitulo: p.subtitulo,
          descripcion: p.descripcion,
          categoria: p.categoria,
          precioCentavos: p.precioCentavos,
          color: p.color,
          colorAcento: p.colorAcento,
          destacado: p.destacado,
          activo: true,
          imagenes: { create: p.imagenes },
          variantes: { create: p.variantes },
        },
      });
    }
  }

  // Pedidos históricos de ejemplo para cliente@orbita.test
  const existingOrders = await prisma.pedido.count();
  if (existingOrders === 0) {
    const aeroProduct = await prisma.producto.findUnique({
      where: { slug: "chaqueta-aeropulse-pro-shell" },
      include: { variantes: true, imagenes: true },
    });
    const apexShirt = await prisma.producto.findUnique({
      where: { slug: "camiseta-compresion-apex" },
      include: { variantes: true, imagenes: true },
    });
    const shortsProduct = await prisma.producto.findUnique({
      where: { slug: "shorts-running-velox" },
      include: { variantes: true, imagenes: true },
    });

    if (aeroProduct && apexShirt && shortsProduct) {
      const aeroM = aeroProduct.variantes.find((v) => v.talla === "M");
      const apexS = apexShirt.variantes.find((v) => v.talla === "S");
      const shortsS = shortsProduct.variantes.find((v) => v.talla === "S");

      await prisma.pedido.create({
        data: {
          numeroPedido: "TPD-2026-1001",
          usuarioId: clientUser.id,
          estado: "entregado",
          subtotalCentavos: 18900,
          descuentoCentavos: 0,
          envioCentavos: 0,
          totalCentavos: 18900,
          codigoCupon: "ENVIOGRATIS",
          nombreCliente: "Camila Morales",
          correoCliente: "cliente@orbita.test",
          telefonoCliente: "+54 11 4820-9100",
          direccionEnvio: "Av. Libertador 4420, Piso 5B",
          ciudadEnvio: "Buenos Aires",
          codigoPostalEnvio: "C1426",
          paisEnvio: "Argentina",
          notas: "Dejar en portería si no respondo el timbre.",
          items: {
            create: [
              {
                productoId: aeroProduct.id,
                varianteId: aeroM?.id,
                nombreProducto: aeroProduct.nombre,
                slugProducto: aeroProduct.slug,
                imagenProducto: aeroProduct.imagenes[0]?.url ?? "",
                talla: "M",
                precioUnitarioCentavos: aeroProduct.precioCentavos,
                cantidad: 1,
              },
            ],
          },
        },
      });

      await prisma.pedido.create({
        data: {
          numeroPedido: "TPD-2026-1002",
          usuarioId: clientUser.id,
          estado: "enviado",
          subtotalCentavos: 10700,
          descuentoCentavos: 1070,
          envioCentavos: 1200,
          totalCentavos: 10830,
          codigoCupon: "BIENVENIDA10",
          nombreCliente: "Camila Morales",
          correoCliente: "cliente@orbita.test",
          telefonoCliente: "+54 11 4820-9100",
          direccionEnvio: "Av. Libertador 4420, Piso 5B",
          ciudadEnvio: "Buenos Aires",
          codigoPostalEnvio: "C1426",
          paisEnvio: "Argentina",
          notas: "",
          items: {
            create: [
              {
                productoId: apexShirt.id,
                varianteId: apexS?.id,
                nombreProducto: apexShirt.nombre,
                slugProducto: apexShirt.slug,
                imagenProducto: apexShirt.imagenes[0]?.url ?? "",
                talla: "S",
                precioUnitarioCentavos: apexShirt.precioCentavos,
                cantidad: 1,
              },
              {
                productoId: shortsProduct.id,
                varianteId: shortsS?.id,
                nombreProducto: shortsProduct.nombre,
                slugProducto: shortsProduct.slug,
                imagenProducto: shortsProduct.imagenes[0]?.url ?? "",
                talla: "S",
                precioUnitarioCentavos: shortsProduct.precioCentavos,
                cantidad: 1,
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
