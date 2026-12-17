# AGENTS.md — Contexto del Proyecto: Tu Punto Deportivo

Este documento resume las decisiones de negocio, arquitectura y diseño ya acordadas para que cualquier sesión nueva en otra máquina retome el proyecto sin perder contexto.

---

## 1. Modelo de Negocio y Uso como Template White-Label

- **Distribuidora multimarca**: la tienda distribuye múltiples marcas deportivas (no es una marca propia única). Marcas iniciales cargadas: **Nike**, **Adidas**, **Puma**, **Under Armour**, **New Balance** y **On Cloud**.
- **Estrategia comercial (GitHub Template)**: el repositorio `gabod3v/tu-punto-deportivo` funciona como **GitHub Template Repository** (vidriera comercial con datos demo). Para cada cliente real nuevo se clona o usa *"Use this template"* para crear una instancia aislada, NO multi-tenant compartido.
- **Onboarding de cliente nuevo**:
  - `npm run client:init` limpia productos/pedidos/usuarios demo, conserva las 6 marcas base y cupones, configura identidad/tema y crea el usuario `ADMIN` del cliente.
  - `npm run db:reset` restaura el demo completo (*Tu Punto Deportivo*) cuando se necesite mostrar la vidriera.
- **Moneda**: fija en **USD** por ahora (no agregar selector de moneda todavía; será un feature futuro independiente).

---

## 2. Stack y Convenciones Técnicas

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4.
- **Base de datos**: SQLite + Prisma 6 (`prisma/dev.db`). Arranque con un solo comando `npm run dev` (hook `predev` en `scripts/ensure-db.mjs` genera Prisma, sincroniza esquema y corre `prisma/seed.ts` si falta `dev.db`).
- **Esquema Prisma y SQLite 100 % en español**:
  - Modelos/tablas: `Usuario` (`usuarios`), `Marca` (`marcas`), `Producto` (`productos`), `VarianteProducto` (`variantes_producto`), `ImagenProducto` (`imagenes_producto`), `Cupon` (`cupones`), `Pedido` (`pedidos`), `ItemPedido` (`items_pedido`), `ConfiguracionTienda` (`configuracion_tienda`).
  - Capa de mappers tipados en `src/modules/db/mappers.ts` que desacopla los nombres en español de la BD de los DTOs de la API y componentes UI.
- **Animaciones**: GSAP + ScrollTrigger (`@gsap/react`), siempre encapsuladas en `gsap.matchMedia()` bajo `(prefers-reduced-motion: no-preference)`.
- **Autenticación**: cookies `HttpOnly` firmadas con JWT (`jose`) + `bcryptjs`. Roles en BD: `CLIENTE` y `ADMIN` (mapeados en sesión a `CUSTOMER` / `ADMIN`).
- **Stock atómico**: checkout en `prisma.$transaction` con decremento condicional (`stock >= cantidad`), devolviendo `409 Conflict` si falta inventario.
- **Git**: commits semánticos en español sin `Co-Authored-By`, trabajando siempre en ramas de feature/docs y mergeando por PR hacia `main`.

---

## 3. Reglas de Dominio y Visibilidad

- **Taxonomía ortogonal de 2 niveles + Marca** (`src/lib/format.ts` → `CATEGORY_TREE`):
  - `Partes de arriba`: `Chaquetas`, `Sudaderas`, `Camisas de compresión`, `Suéteres`, `Camisetas`
  - `Partes de abajo`: `Shorts`, `Monos`, `Licras`
  - `Calzado`: `Zapatos`
  - `Accesorios`: `Bolsos`, `Balones`
  - Filtros combinables en `/tienda` y `/api/products`: `brand`, `category`, `subcategory`, `size`, `minPrice`, `maxPrice`, `q`, `sort`.
- **Promociones / Cupones** (`BIENVENIDA10` = 10 % OFF; `ENVIOGRATIS` = envío gratis en compras > USD 100):
  - **Visibilidad estricta**: solo se muestran a **visitantes sin sesión** (franja del navbar y bloque de bienvenida en la landing), en **`/registro`** y en **`/cuenta`** para clientes (`CUSTOMER`).
  - **No mostrar** en footer, en ficha de producto ni a usuarios `ADMIN`.
- **Panel Admin (`/admin`)**:
  - Visible únicamente para rol `ADMIN`.
  - **Nunca exponer** credenciales demo de admin ni enlaces de administración en footer, login público o vistas de clientes.
  - Credenciales de prueba en demo local (solo documentación): `cliente@orbita.test / cliente1234` y `admin@orbita.test / admin1234`.

---

## 4. Sistema Visual y Motor de Temas

- **Estética actual**: inspirada en **PUMA** (`us.puma.com`) — geometría recta (`rounded-[2px]`), botones rectangulares de alto contraste en mayúsculas, mega-menú desplegable con imagen destacada por categoría, tarjetas de producto con cambio a ángulo secundario y tira rápida de tallas disponibles en hover.
- **Motor de temas claro/oscuro y 5 canales de color** (`src/modules/settings/`, `/admin/apariencia`):
  - Modos: **Oscuro** (`oscuro`) y **Claro** (`claro`).
  - 5 colores configurables con validación WCAG de contraste y luminancia: `colorFondo`, `colorSuperficie`, `colorAcento` (primario/botones), `colorSecundario` (etiquetas, barras y detalles) y `colorBarraSuperior`.
  - 10 paletas prearmadas (incluyendo *PUMA Speed Oscuro* y *PUMA Clásico Blanco*).
  - 19 variables CSS semánticas (`--tpd-*`, `--brand-*`) inyectadas en SSR desde `src/app/layout.tsx` sin FOUC.
  - Subida directa de logo e imagen de portada desde `/admin/apariencia` (`/api/admin/settings/upload`, con bloqueo XSS en SVG).

---

## 5. Estado Actual al Retomar

- Último PR mergeado en `main`: **PR #6** (motor de temas claro/oscuro + estética PUMA).
- Compilación verificada: `npx tsc --noEmit` y `npm run build` pasan con 0 errores.
- Pendiente opcional al abrir en la PC personal: inspección visual rápida en navegador de los modos *PUMA Speed Oscuro* y *PUMA Clásico Blanco* en `/admin/apariencia`, y luego continuar con las nuevas funcionalidades que pida el usuario.
