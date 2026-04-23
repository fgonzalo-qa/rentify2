# 🚀 Rentify v2 — Guía de instalación

Plataforma de alquiler peer-to-peer con **3 roles de usuario**, comisión del 10% y framework de testing con Playwright.

---

## 📁 Estructura del proyecto

```
rentify/
├── src/
│   ├── index.ts                      ← Servidor Express
│   ├── types/index.ts                ← Tipos TypeScript
│   ├── models/database.ts            ← DB en memoria + seed
│   ├── middleware/auth.ts             ← JWT + control de roles
│   └── controllers/
│       ├── authController.ts         ← Register, Login, Perfil
│       ├── productsController.ts     ← Catálogo público
│       ├── cartController.ts         ← Carrito
│       ├── ordersController.ts       ← Órdenes + Stripe + split
│       ├── listingsController.ts     ← Publicar productos (owner)
│       └── adminController.ts        ← Panel admin
├── frontend/public/index.html        ← SPA completa (3 roles)
├── tests/
│   ├── helpers.ts                    ← Utilidades compartidas
│   ├── e2e/
│   │   ├── auth.spec.ts              ← Tests de autenticación
│   │   ├── catalog.spec.ts           ← Tests de catálogo
│   │   ├── checkout.spec.ts          ← Tests de carrito y pago
│   │   └── roles.spec.ts             ← Tests de los 3 roles
│   └── api/
│       └── api.spec.ts               ← 50+ tests de API REST
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── .env
```

---

## ✅ Requisitos

```bash
node --version   # v18 o superior
npm --version    # v9 o superior
```

---

## ▶️ Instalación y arranque (4 comandos)

```bash
# 1. Instalar dependencias
npm install

# 2. Instalar navegadores de Playwright
npx playwright install

# 3. Levantar el servidor
npm run dev:server

# 4. Abrir en el navegador
# http://localhost:3001
```

---

## 👤 Usuarios demo

| Rol | Email | Contraseña | Acceso |
|---|---|---|---|
| **Admin** | admin@rentify.com | 123456 | Dashboard, moderar productos, gestionar usuarios |
| **Propietario** | owner@rentify.com | 123456 | Publicar productos, ver ganancias (90%) |
| **Inquilino** | test@test.com | 123456 | Explorar y alquilar productos |

---

## 🧪 Correr los tests

```bash
npm test                  # todos los tests
npm run test:e2e          # solo E2E (navegador)
npm run test:api          # solo API REST
npm run test:ui           # interfaz visual interactiva
npm run test:report       # reporte HTML con resultados
```

---

## 💰 Modelo de negocio (10% de comisión)

Cuando un inquilino paga un alquiler:
- **90%** → al propietario del producto
- **10%** → a Rentify (plataforma)

El split se calcula automáticamente en cada orden y se registra en `order.platformFee` y `order.ownerEarnings`.

---

## 🔌 API — Endpoints principales

### Públicos (sin auth)
```
GET  /api/health
GET  /api/products
GET  /api/products/:id
GET  /api/products/categories
POST /api/auth/register
POST /api/auth/login
```

### Autenticados (cualquier rol)
```
GET  /api/auth/me
PUT  /api/auth/me
GET  /api/cart
POST /api/cart/items
DELETE /api/cart/items/:productId
DELETE /api/cart
POST /api/orders
GET  /api/orders
GET  /api/orders/:id
GET  /api/orders/:id/earnings
POST /api/payments/intent
POST /api/payments/confirm
GET  /api/listings/split
```

### Solo owner y admin
```
POST /api/listings
GET  /api/listings/mine
```

### Solo admin
```
GET  /api/admin/dashboard
GET  /api/admin/products
POST /api/admin/products/:id/moderate   { action: "approve" | "reject" }
GET  /api/admin/users
PUT  /api/admin/users/:userId/role      { role: "admin" | "owner" | "renter" }
```

---

## 🔧 Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm run dev:server` | Servidor con hot-reload |
| `npm run build` | Compilar TypeScript |
| `npm start` | Producción (requiere build) |
| `npm test` | Todos los tests |
| `npm run test:e2e` | Solo tests E2E |
| `npm run test:api` | Solo tests de API |
| `npm run test:ui` | Interfaz visual Playwright |
| `npm run test:report` | Ver reporte HTML |

---

## ❓ Problemas comunes

**Puerto ocupado:**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Tests fallan con "Connection refused":**
Asegurate de que el servidor está corriendo antes de lanzar los tests.

**Playwright no encuentra los navegadores:**
```bash
npx playwright install --with-deps
```
