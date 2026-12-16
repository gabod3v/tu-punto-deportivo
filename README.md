# Tu Punto Deportivo

Tienda online de ropa deportiva de alto rendimiento con landing oscura animada con GSAP + ScrollTrigger, catálogo filtrable, carrito persistente, cupones de descuento, checkout atómico con control real de stock, autenticación por roles y panel de administración.

---

## Stack Tecnológico

- **Frontend y API**: Next.js 15 (App Router) + React 19 + TypeScript
- **Estilos**: Tailwind CSS v4 (diseño oscuro deportivo, tipografía `Barlow Condensed` + `Inter`)
- **Animaciones**: GSAP + ScrollTrigger (`@gsap/react`), respetando `prefers-reduced-motion` vía `gsap.matchMedia()`
- **Base de datos**: SQLite + Prisma 6 (`prisma/dev.db`, arranque e inicialización automáticos; modelos Prisma y tablas SQLite en español: `usuarios`, `productos`, `variantes_producto`, `imagenes_producto`, `cupones`, `pedidos`, `items_pedido`)
- **Autenticación y validación**: JWT (`jose`) en cookies `HttpOnly`, contraseñas con `bcryptjs`, esquemas `zod`

---

## Arranque Rápido (Un Solo Comando)

```bash
npm install
npm run dev
```

Al ejecutar `npm run dev`, el script `predev` (`scripts/ensure-db.mjs`) crea `.env` si falta, genera el cliente de Prisma, inicializa SQLite y carga automáticamente todos los datos de ejemplo (productos, stock por talla, cupones y usuarios) antes de levantar la aplicación en:

**http://localhost:3000**

### Comandos útiles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicializa la BD si hace falta y levanta el servidor en `localhost:3000` |
| `npm run build` | Verifica la BD y compila el proyecto para producción |
| `npm run start` | Inicia la compilación de producción en `localhost:3000` |
| `npm run db:seed` | Vuelve a ejecutar la carga inicial idempotente |
| `npm run db:reset` | Reinicia la base de datos SQLite y recarga todos los datos de ejemplo |
| `npx prisma studio` | Abre el explorador visual de la base de datos (tablas y campos en español) |

---

## Credenciales de Prueba

| Rol | Correo | Contraseña | Acceso |
| :--- | :--- | :--- | :--- |
| **Cliente** | `cliente@orbita.test` | `cliente1234` | Tienda, checkout e historial de pedidos en `/cuenta` |
| **Administrador** | `admin@orbita.test` | `admin1234` | Panel completo en `/admin` (productos, stock y pedidos) |

---

## Cupones Disponibles

| Código | Beneficio | Condición |
| :--- | :--- | :--- |
| `BIENVENIDA10` | **10 % de descuento** sobre el subtotal | Válido en cualquier compra |
| `ENVIOGRATIS` | **Envío gratis** (ahorro de USD 12.00) | Compras superiores a **USD 100.00** |

Cualquier código inexistente o que no cumpla la condición muestra un mensaje de error claro tanto en el checkout como en la API (`POST /api/coupons/validate`).

---

## Funcionalidades Principales

### Landing Page (`/`)
- Hero a pantalla completa con la prenda destacada (`AeroPulse Pro Shell`) y animación escalonada con GSAP.
- Sección fija (`ScrollTrigger` con `pin` + `scrub`) donde la prenda rota a través de tres ángulos y transiciona entre tres combinaciones de color (*Obsidiana Volt*, *Carmesí Técnico* y *Cobalto Glacial*).
- Galería horizontal de la colección controlada por scroll en escritorio y scroll táctil en móvil.
- Microinteracciones en botones y tarjetas, transiciones suaves entre rutas y soporte completo para `prefers-reduced-motion: reduce`.

### Tienda Multimarca y Compras
- **Marcas y taxonomía de 2 niveles**: distribuidora multimarca (**Nike, Adidas, Puma, Under Armour, New Balance y On Cloud**) organizada en `Partes de arriba` (*Chaquetas, Sudaderas, Camisas de compresión, Suéteres, Camisetas*), `Partes de abajo` (*Shorts, Monos, Licras*), `Calzado` (*Zapatos*) y `Accesorios` (*Bolsos, Balones*).
- **Catálogo (`/tienda`)**: búsqueda en tiempo real y filtros combinables por marca, categoría, subcategoría, talla disponible, rango de precio y ordenamiento.
- **Beneficios contextuales**: las promociones (`BIENVENIDA10` y `ENVIOGRATIS`) se muestran a visitantes sin sesión, durante el registro (`/registro`) y en la pantalla de cliente (`/cuenta`). El panel `/admin` solo es visible y accesible para administradores.
- **Ficha de producto (`/producto/[slug]`)**: galería multi-imagen, selector de talla con stock real por talla y bloqueo de tallas agotadas.
- **Carrito persistente (`/carrito` y drawer lateral `<dialog>`)**: guardado en `localStorage` con sincronización automática contra el stock real del servidor (`/api/cart/sync`).
- **Checkout (`/checkout`)**: formulario de envío con validaciones, aplicación de cupones y transacción atómica en Prisma (`prisma.$transaction`) que descuenta el stock e impide comprar más unidades de las disponibles (`409 Conflict`).
- **Confirmación (`/pedido/[orderNumber]`)**: comprobante con número de pedido (`TPD-YYYY-XXXXXX`), resumen de costos y dirección de entrega.
- **Cuenta (`/login`, `/registro`, `/cuenta`)**: registro, inicio de sesión e historial personal de pedidos.

### Panel de Administración (`/admin`)
- Protegido en servidor (layout) y en todos los endpoints `/api/admin/**` exclusivamente para rol `ADMIN`.
- **Resumen (`/admin`)**: métricas de catálogo, alertas de stock bajo, pedidos totales/pendientes e ingresos.
- **Productos y Stock (`/admin/productos`)**: crear, editar y eliminar productos, y actualizar el stock por talla al instante.
- **Pedidos (`/admin/pedidos`)**: consultar pedidos con detalle de ítems y cambiar el estado (`pendiente`, `enviado`, `entregado`).

---

## Estructura del Proyecto

```text
├── prisma/
│   ├── schema.prisma          # Esquema relacional SQLite
│   └── seed.ts                # Datos de ejemplo (usuarios, catálogo, cupones, pedidos)
├── public/images/             # Fotografía de estudio en fondo oscuro (hero y productos)
├── scripts/
│   └── ensure-db.mjs          # Bootstrap automático pre-dev/pre-build
└── src/
    ├── app/
    │   ├── api/               # Route Handlers (auth, products, coupons, cart, orders, admin)
    │   ├── admin/             # Panel exclusivo para rol ADMIN
    │   ├── tienda/            # Catálogo con filtros
    │   ├── producto/[slug]/   # Ficha de producto
    │   ├── carrito/           # Carrito completo
    │   ├── checkout/          # Formulario de envío y cupones
    │   ├── pedido/[orderNumber]/ # Confirmación de compra
    │   ├── login/ registro/ cuenta/ # Autenticación e historial del cliente
    │   └── page.tsx           # Landing oscura con GSAP
    ├── components/            # Componentes modulares (landing, layout, store, admin)
    ├── context/               # AuthContext y CartContext persistente
    ├── modules/               # Reglas de negocio, esquemas Zod y servicios transaccionales
    └── lib/                   # Prisma singleton, JWT/bcrypt, GSAP y formateo
```
