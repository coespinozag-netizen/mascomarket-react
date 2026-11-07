# 🐾 MascoMarket – Tienda de mascotas

Proyecto de la **Evaluación Parcial 2** de DSY1104 Desarrollo FullStack II (Duoc UC).
Tienda online de productos para mascotas, migrada desde HTML/CSS/JavaScript a **React**, con diseño responsivo en **Bootstrap** y pruebas unitarias con **Jasmine y Karma**.

## Tecnologías

| Área | Herramienta |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Navegación | React Router |
| Estilos | Bootstrap 5.3 |
| API de prueba | json-server 0.17.4 (`db.json`) |
| Pruebas | Jasmine + Karma + Testing Library + cobertura con istanbul |

## Funcionalidades

- Catálogo con buscador y filtro por categoría (Perros, Gatos, Accesorios)
- Detalle de producto con selector de cantidad
- Carrito de compras persistente (localStorage) y checkout con validación
- Inicio de sesión y registro con roles (Cliente / Empleado)
- Panel de administración con CRUD de productos (solo empleados)
- Diseño responsivo: celular, tablet y escritorio

## Cómo ejecutarlo

Requisitos: Node.js 20.19 o superior y Google Chrome (para las pruebas).

```bash
npm install          # instala las dependencias
npm run api          # terminal 1: API en http://127.0.0.1:3000
npm run dev          # terminal 2: app en http://localhost:5173
```

### Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Empleado | empleado@mascomarket.cl | admin |
| Cliente | cliente@mascomarket.cl | 123 |

## Pruebas unitarias

```bash
npm test             # ejecuta las 84 pruebas y genera la cobertura
npm run test:watch   # abre Chrome con el reporte de Jasmine
```

Resultado: **84 de 84 pruebas aprobadas**. Cobertura: 88,37 % de sentencias, 91,78 % de ramas, 78,15 % de funciones y 91,63 % de líneas.
El reporte HTML queda en `coverage/html/index.html`.

## Estructura

```
src/
├── components/   Navbar, ProductCard, Footer, FormularioProducto, SoloEmpleados
├── pages/        Inicio, Catálogo, Detalle, Carrito, Checkout, Login, Admin, 404
├── services/     Llamadas a la API (productos, usuarios)
├── utils/        Lógica del carrito, validaciones y formato
├── types/        Tipos de TypeScript
└── test/         Datos de ejemplo para las pruebas
```
