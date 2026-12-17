import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("[seed] Iniciando carga de datos de Tu Punto Deportivo...");

  await prisma.configuracionTienda.upsert({
    where: { id: "principal" },
    update: {
      nombreTienda: "Tu Punto Deportivo",
      nombreCorto: "TU PUNTO",
      eslogan: "Tienda Multimarca",
      descripcionPie:
        "Curaduría multimarca de indumentaria, calzado y equipamiento técnico para entrenamiento y competición.",
      logoUrl: "",
      modoTema: "oscuro",
      colorFondo: "#080808",
      colorSuperficie: "#121212",
      colorAcento: "#FFFFFF",
      colorSecundario: "#E5E5E5",
      colorBarraSuperior: "#111111",
      heroEtiqueta: "DISTRIBUIDORA MULTIMARCA · COLECCIÓN OFICIAL",
      heroTitulo: "LAS MEJORES MARCAS. UN SOLO PUNTO.",
      heroSubtitulo:
        "Curaduría deportiva de Nike, Adidas, On Cloud, Puma, Under Armour y New Balance.",
      heroImagenUrl: "/images/campaigns/hero-main.jpg",
      whatsappContacto: "",
      instagramUrl: "",
      correoSoporte: "soporte@tupuntodeportivo.test",
    },
    create: {
      id: "principal",
      nombreTienda: "Tu Punto Deportivo",
      nombreCorto: "TU PUNTO",
      eslogan: "Tienda Multimarca",
      descripcionPie:
        "Curaduría multimarca de indumentaria, calzado y equipamiento técnico para entrenamiento y competición.",
      logoUrl: "",
      modoTema: "oscuro",
      colorFondo: "#080808",
      colorSuperficie: "#121212",
      colorAcento: "#FFFFFF",
      colorSecundario: "#E5E5E5",
      colorBarraSuperior: "#111111",
      heroEtiqueta: "DISTRIBUIDORA MULTIMARCA · COLECCIÓN OFICIAL",
      heroTitulo: "LAS MEJORES MARCAS. UN SOLO PUNTO.",
      heroSubtitulo:
        "Curaduría deportiva de Nike, Adidas, On Cloud, Puma, Under Armour y New Balance.",
      heroImagenUrl: "/images/campaigns/hero-main.jpg",
      whatsappContacto: "",
      instagramUrl: "",
      correoSoporte: "soporte@tupuntodeportivo.test",
    },
  });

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

  // Marcas
  const marcasSeed = [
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

  const brandIdBySlug = new Map<string, string>();
  for (const m of marcasSeed) {
    const brand = await prisma.marca.upsert({
      where: { slug: m.slug },
      update: {
        nombre: m.nombre,
        lema: m.lema,
        destacada: m.destacada,
        orden: m.orden,
      },
      create: {
        slug: m.slug,
        nombre: m.nombre,
        lema: m.lema,
        destacada: m.destacada,
        orden: m.orden,
      },
    });
    brandIdBySlug.set(m.slug, brand.id);
  }

  const productosSeed = [
    {
      slug: "chaqueta-aeropulse-pro-shell",
      marcaSlug: "nike",
      nombre: "AeroPulse Storm-FIT Shell",
      subtitulo: "Membrana Storm-FIT 3 capas · Ultraligera 240g",
      descripcion:
        "Chaqueta técnica insignia diseñada para entrenamientos nocturnos y clima extremo. Tejido ripstop sellado con ventilación láser dorsal, cremallera estanca reflectante y corte ergonómico de alta movilidad.",
      categoria: "Partes de arriba",
      subcategoria: "Chaquetas",
      precioCentavos: 18900,
      color: "Obsidiana / Volt",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/hero/aeropulse-volt.jpg",
          textoAlt: "AeroPulse Storm-FIT Shell vista frontal Obsidiana Volt",
          orden: 0,
        },
        {
          url: "/images/hero/aeropulse-crimson.jpg",
          textoAlt: "AeroPulse Storm-FIT Shell perfil técnico Carmesí",
          orden: 1,
        },
        {
          url: "/images/hero/aeropulse-cobalt.jpg",
          textoAlt: "AeroPulse Storm-FIT Shell vista dorsal Cobalto Glacial",
          orden: 2,
        },
      ],
      variantes: [
        { talla: "XS", stock: 3, sku: "TPD-NK-AP-XS" },
        { talla: "S", stock: 7, sku: "TPD-NK-AP-S" },
        { talla: "M", stock: 12, sku: "TPD-NK-AP-M" },
        { talla: "L", stock: 5, sku: "TPD-NK-AP-L" },
        { talla: "XL", stock: 0, sku: "TPD-NK-AP-XL" },
      ],
    },
    {
      slug: "zapatillas-on-cloudboom-stride",
      marcaSlug: "on-cloud",
      nombre: "On Cloudboom Carbon Stride",
      subtitulo: "Placa Speedboard de carbono · Amortiguación CloudTec",
      descripcion:
        "Zapatillas de competición para asfalto con geometría suiza CloudTec y placa de fibra de carbono completa. Ajuste tipo calcetín ultraligero para bajar tus marcas en 10K, media y maratón.",
      categoria: "Calzado",
      subcategoria: "Zapatos",
      precioCentavos: 21500,
      color: "Carbón / Volt Eléctrico",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/carbon-running-sneakers.jpg",
          textoAlt: "On Cloudboom Carbon Stride vista tres cuartos",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 4, sku: "TPD-ON-CB-S" },
        { talla: "M", stock: 9, sku: "TPD-ON-CB-M" },
        { talla: "L", stock: 6, sku: "TPD-ON-CB-L" },
        { talla: "XL", stock: 2, sku: "TPD-ON-CB-XL" },
      ],
    },
    {
      slug: "camisa-compresion-ua-apex",
      marcaSlug: "under-armour",
      nombre: "Camisa Compresión HeatGear Apex",
      subtitulo: "Secado ultrarrápido · Malla geométrica transpirable",
      descripcion:
        "Primera capa de compresión graduada HeatGear que estabiliza el tren superior durante sesiones intensas de fuerza o HIIT. Paneles microperforados bajo brazos y espalda con costuras planas antirozaduras.",
      categoria: "Partes de arriba",
      subcategoria: "Camisas de compresión",
      precioCentavos: 5800,
      color: "Grafito / Detalle Volt",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/compression-tshirt.jpg",
          textoAlt: "Camisa Compresión HeatGear Apex en grafito oscuro",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 6, sku: "TPD-UA-HG-XS" },
        { talla: "S", stock: 14, sku: "TPD-UA-HG-S" },
        { talla: "M", stock: 18, sku: "TPD-UA-HG-M" },
        { talla: "L", stock: 11, sku: "TPD-UA-HG-L" },
        { talla: "XL", stock: 4, sku: "TPD-UA-HG-XL" },
      ],
    },
    {
      slug: "shorts-adidas-velox",
      marcaSlug: "adidas",
      nombre: 'Shorts Running Adizero Velox 5"',
      subtitulo: "Tejido featherweight · Bolsillo trasero con cremallera",
      descripcion:
        "Shorts técnicos de corte split con forro interior transpirable, ribetes reflectantes 360° y bolsillo posterior seguro para geles o teléfono sin rebote durante el ritmo rápido.",
      categoria: "Partes de abajo",
      subcategoria: "Shorts",
      precioCentavos: 4900,
      color: "Negro Mate / Plata",
      colorAcento: "#38BDF8",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/running-shorts.jpg",
          textoAlt: "Shorts Running Adizero Velox con detalles reflectantes",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 5, sku: "TPD-AD-VL-XS" },
        { talla: "S", stock: 10, sku: "TPD-AD-VL-S" },
        { talla: "M", stock: 15, sku: "TPD-AD-VL-M" },
        { talla: "L", stock: 8, sku: "TPD-AD-VL-L" },
        { talla: "XL", stock: 3, sku: "TPD-AD-VL-XL" },
      ],
    },
    {
      slug: "mono-puma-kinetic-tech",
      marcaSlug: "puma",
      nombre: "Mono Deportivo Kinetic Tech",
      subtitulo: "Rodillas articuladas · Bolsillos termosellados",
      descripcion:
        "Mono técnico cónico con tejido fleece térmico estructurado que conserva el calor sin añadir peso. Ideal para calentamiento en frío, recuperación post-entreno o uso urbano deportivo.",
      categoria: "Partes de abajo",
      subcategoria: "Monos",
      precioCentavos: 9600,
      color: "Obsidiana Mate",
      colorAcento: "#C6FF00",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/tech-fleece-joggers.jpg",
          textoAlt: "Mono Deportivo Kinetic Tech negro mate",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 0, sku: "TPD-PM-KT-XS" },
        { talla: "S", stock: 8, sku: "TPD-PM-KT-S" },
        { talla: "M", stock: 13, sku: "TPD-PM-KT-M" },
        { talla: "L", stock: 9, sku: "TPD-PM-KT-L" },
        { talla: "XL", stock: 5, sku: "TPD-PM-KT-XL" },
      ],
    },
    {
      slug: "sudadera-adidas-obsidian",
      marcaSlug: "adidas",
      nombre: "Sudadera Térmica Obsidian",
      subtitulo: "Algodón técnico 420gsm · Silueta arquitectónica",
      descripcion:
        "Sudadera estructurada de alto gramaje con interior cepillado térmico, capucha de doble capa y bolsillo canguro oculto con cremallera interior para llaves y auriculares.",
      categoria: "Partes de arriba",
      subcategoria: "Sudaderas",
      precioCentavos: 11800,
      color: "Grafito Profundo",
      colorAcento: "#F43F5E",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/thermal-training-hoodie.jpg",
          textoAlt: "Sudadera Térmica Obsidian grafito oscuro",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 6, sku: "TPD-AD-OB-S" },
        { talla: "M", stock: 10, sku: "TPD-AD-OB-M" },
        { talla: "L", stock: 7, sku: "TPD-AD-OB-L" },
        { talla: "XL", stock: 3, sku: "TPD-AD-OB-XL" },
      ],
    },
    {
      slug: "chaqueta-puma-trail-horizon",
      marcaSlug: "puma",
      nombre: "Cortavientos Trail Horizon",
      subtitulo: "Empacable en su bolsillo · Repelente al agua DWR",
      descripcion:
        "Protección compacta frente a viento y lluvia fina en montaña. Incorpora capucha ajustable compatible con gorra de trail, puños elásticos sellados y ventilación activa en espalda.",
      categoria: "Partes de arriba",
      subcategoria: "Chaquetas",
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
        { talla: "S", stock: 5, sku: "TPD-PM-TH-S" },
        { talla: "M", stock: 9, sku: "TPD-PM-TH-M" },
        { talla: "L", stock: 4, sku: "TPD-PM-TH-L" },
        { talla: "XL", stock: 2, sku: "TPD-PM-TH-XL" },
      ],
    },
    {
      slug: "camiseta-nike-seamless-cobalt",
      marcaSlug: "nike",
      nombre: "Camiseta Seamless Pro Cobalt",
      subtitulo: "Espalda perforada láser · Sin costuras",
      descripcion:
        "Camiseta deportiva de tejido circular seamless que elimina cualquier fricción en tiradas largas. Microventilación posterior cortada a láser para máxima evaporación térmica.",
      categoria: "Partes de arriba",
      subcategoria: "Camisetas",
      precioCentavos: 4400,
      color: "Azul Cobalto / Obsidiana",
      colorAcento: "#38BDF8",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/seamless-sports-tank.jpg",
          textoAlt: "Camiseta Seamless Pro Cobalt espalda perforada láser",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 9, sku: "TPD-NK-SC-XS" },
        { talla: "S", stock: 12, sku: "TPD-NK-SC-S" },
        { talla: "M", stock: 11, sku: "TPD-NK-SC-M" },
        { talla: "L", stock: 6, sku: "TPD-NK-SC-L" },
      ],
    },
    {
      slug: "sueter-new-balance-core",
      marcaSlug: "new-balance",
      nombre: "Suéter Técnico Athletics Core",
      subtitulo: "Felpa francesa transpirable · Ajuste atlético limpio",
      descripcion:
        "Suéter deportivo de cuello estructurado confeccionado en mezcla técnica de algodón peinado y poliéster reciclado. Regula la temperatura en calentamientos matutinos y desplazamientos diarios.",
      categoria: "Partes de arriba",
      subcategoria: "Suéteres",
      precioCentavos: 9200,
      color: "Antracita / Plata",
      colorAcento: "#FFFFFF",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/thermal-training-hoodie.jpg",
          textoAlt: "Suéter Técnico Athletics Core en antracita",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 7, sku: "TPD-NB-AC-S" },
        { talla: "M", stock: 11, sku: "TPD-NB-AC-M" },
        { talla: "L", stock: 8, sku: "TPD-NB-AC-L" },
        { talla: "XL", stock: 4, sku: "TPD-NB-AC-XL" },
      ],
    },
    {
      slug: "licras-ua-velocity-pro",
      marcaSlug: "under-armour",
      nombre: "Licras de Compresión Velocity Pro",
      subtitulo: "Tejido 4-Way Stretch · Cintura antideslizante",
      descripcion:
        "Licras largas de soporte muscular enfocadas en running de alta cadencia y entrenamiento funcional. Absorben humedad al instante y mantienen ajuste firme sin enrollarse.",
      categoria: "Partes de abajo",
      subcategoria: "Licras",
      precioCentavos: 6400,
      color: "Negro Carbón",
      colorAcento: "#38BDF8",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/tech-fleece-joggers.jpg",
          textoAlt: "Licras de Compresión Velocity Pro en negro carbón",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "XS", stock: 5, sku: "TPD-UA-VP-XS" },
        { talla: "S", stock: 10, sku: "TPD-UA-VP-S" },
        { talla: "M", stock: 12, sku: "TPD-UA-VP-M" },
        { talla: "L", stock: 7, sku: "TPD-UA-VP-L" },
      ],
    },
    {
      slug: "zapatillas-new-balance-fuelcell",
      marcaSlug: "new-balance",
      nombre: "FuelCell Tempo Pro V2",
      subtitulo: "Espuma FuelCell propulsiva · Upper Hypoknit",
      descripcion:
        "Zapatillas ligeras de entrenamiento rápido y ritmo controlado con entresuela FuelCell de alto retorno energético y suela de caucho estratégicamente reforzada para tracción en seco y mojado.",
      categoria: "Calzado",
      subcategoria: "Zapatos",
      precioCentavos: 16800,
      color: "Obsidiana / Blanco Puro",
      colorAcento: "#FFFFFF",
      destacado: true,
      imagenes: [
        {
          url: "/images/products/carbon-running-sneakers.jpg",
          textoAlt: "FuelCell Tempo Pro V2 vista lateral",
          orden: 0,
        },
      ],
      variantes: [
        { talla: "S", stock: 5, sku: "TPD-NB-FC-S" },
        { talla: "M", stock: 8, sku: "TPD-NB-FC-M" },
        { talla: "L", stock: 7, sku: "TPD-NB-FC-L" },
        { talla: "XL", stock: 3, sku: "TPD-NB-FC-XL" },
      ],
    },
    {
      slug: "bolso-nike-duffel-apex",
      marcaSlug: "nike",
      nombre: "Bolso Duffel Impermeable Apex 38L",
      subtitulo: "Nylon balístico 900D · Compartimento ventilado calzado",
      descripcion:
        'Bolso deportivo convertible a mochila fabricado en nylon balístico TPU resistente al agua. Incluye compartimento independiente para zapatillas, funda acolchada para portátil de 16" y herrajes metálicos mate.',
      categoria: "Accesorios",
      subcategoria: "Bolsos",
      precioCentavos: 8800,
      color: "Negro Balístico",
      colorAcento: "#C6FF00",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/waterproof-gym-duffel.jpg",
          textoAlt: "Bolso Duffel Impermeable Apex 38L negro balístico",
          orden: 0,
        },
      ],
      variantes: [{ talla: "UNICA", stock: 14, sku: "TPD-NK-DF-UNICA" }],
    },
    {
      slug: "balon-adidas-pro-match",
      marcaSlug: "adidas",
      nombre: "Balón Oficial Pro Match Night",
      subtitulo: "Paneles termosellados sin costuras · Talla 5 reglamentaria",
      descripcion:
        "Balón de partido con superficie microtexturizada para control preciso bajo lluvia y cámara de butilo de alta retención de aire. Gráfica de alto contraste para partidos nocturnos.",
      categoria: "Accesorios",
      subcategoria: "Balones",
      precioCentavos: 5400,
      color: "Obsidiana / Blanco Reflectante",
      colorAcento: "#FFFFFF",
      destacado: false,
      imagenes: [
        {
          url: "/images/products/pro-match-ball.svg",
          textoAlt: "Balón Oficial Pro Match Night de paneles termosellados",
          orden: 0,
        },
      ],
      variantes: [{ talla: "UNICA", stock: 20, sku: "TPD-AD-BM-UNICA" }],
    },
  ];

  for (const p of productosSeed) {
    const marcaId = brandIdBySlug.get(p.marcaSlug);
    if (!marcaId) {
      throw new Error(`Marca no encontrada para slug: ${p.marcaSlug}`);
    }

    const existing = await prisma.producto.findUnique({
      where: { slug: p.slug },
    });

    if (!existing) {
      await prisma.producto.create({
        data: {
          slug: p.slug,
          marcaId,
          nombre: p.nombre,
          subtitulo: p.subtitulo,
          descripcion: p.descripcion,
          categoria: p.categoria,
          subcategoria: p.subcategoria,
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
      where: { slug: "camisa-compresion-ua-apex" },
      include: { variantes: true, imagenes: true },
    });
    const shortsProduct = await prisma.producto.findUnique({
      where: { slug: "shorts-adidas-velox" },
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

  console.log("[seed] Datos iniciales listos (6 marcas, 13 productos, 2 pedidos).");
}

main()
  .catch((err) => {
    console.error("[seed] Error cargando datos:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
