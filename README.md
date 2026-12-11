# 🐾 MascoMarket – Frontend

Tienda online de productos para mascotas. Proyecto del **Examen Final Transversal** de DSY1104 Desarrollo FullStack II (Duoc UC).
Frontend en **React** con diseño responsivo en **Bootstrap**, conectado a una API REST en **Spring Boot + MySQL** con autenticación **JWT**.

Backend (Spring Boot): repositorio `mascomarket-backend`.

## Tecnologías

| Área | Herramienta |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Navegación | React Router |
| Estilos | Bootstrap 5.3 (responsivo) |
| Backend | API REST Spring Boot + MySQL (JWT, roles EMPLEADO / CLIENTE) |
| Pruebas | Jasmine + Karma + Testing Library, cobertura con istanbul |
| Despliegue | Amazon S3 (sitio estático) |

## Funcionalidades

- Catálogo con buscador (con sugerencias) y filtro por categoría (categorías desde la API)
- Detalle de producto, carrito persistente y checkout con validación y autocompletar
- Registro e inicio de sesión con JWT; la sesión se mantiene al recargar la página
- "Mis compras" para el cliente: historial de órdenes guardadas en MySQL
- Panel de administración (solo EMPLEADO): CRUD de productos y listado de ventas
- Video de presentación embebido (HTML5) y estructura semántica (`header`, `nav`, `main`, `section`, `article`, `footer`)

## Cómo ejecutarlo

Requisitos: Node.js 20.19 o superior, el backend corriendo en `http://localhost:8080` y Google Chrome (para las pruebas).

```bash
npm install
npm run dev          # http://localhost:5173 (las llamadas a /api pasan al backend por el proxy de Vite)
```

### Cuentas de prueba (desarrollo)

| Rol | Correo | Contraseña |
|---|---|---|
| Empleado | empleado@mascomarket.cl | Empleado123 |
| Cliente | cliente@mascomarket.cl | Cliente123 |

## Pruebas unitarias

```bash
npm test             # ejecuta las pruebas en Chrome headless y genera la cobertura
npm run test:watch   # abre Chrome con el reporte de Jasmine
```

Resultado: **117 pruebas aprobadas**. Cobertura: 91,45 % de sentencias, 92,27 % de ramas, 85,43 % de funciones y 93,13 % de líneas.
El reporte HTML queda en `coverage/html/index.html`.

## Despliegue (AWS S3)

1. Copiar `.env.production.example` como `.env.production` y poner la IP del backend: `VITE_API_URL=http://TU_ELASTIC_IP/api`
2. `npm run build`
3. Subir el contenido de `dist/` al bucket S3 con hosting de sitio web estático.

## Estructura

```
src/
├── components/   Navbar, ProductCard, Footer, FormularioProducto, VentasAdmin, guardias de rutas
├── pages/        Inicio, Catálogo, Detalle, Carrito, Checkout, Mis compras, Login, Admin, 404
├── services/     Cliente HTTP con JWT (api.ts) y llamadas a la API (productos, auth, órdenes)
├── utils/        Lógica del carrito, validaciones, formato y comunas
├── types/        Tipos de TypeScript (iguales al JSON de la API)
└── test/         Datos de ejemplo y simulador de la API para las pruebas
```
