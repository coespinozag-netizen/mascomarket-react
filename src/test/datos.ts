// Datos de ejemplo que comparten todas las pruebas (no se mide su cobertura)
import type { Producto } from '../types/Producto';
import type { ItemCarrito } from '../types/Carrito';

export const PERRO: Producto = {
  id: 1, nombre: 'Alimento Perro 15 kg', categoria: 'perros', precio: 42990, stock: 10,
  imagen: '/img/logo-mascomarket.jpg', descripcion: 'Alimento para perros adultos.',
};
export const GATO: Producto = {
  id: 2, nombre: 'Arena Sanitaria 10 kg', categoria: 'gatos', precio: 9990, stock: 3,
  imagen: '/img/logo-mascomarket.jpg', descripcion: 'Arena aglomerante para gatos.',
};
export const CORREA: Producto = {
  id: 3, nombre: 'Correa Retráctil', categoria: 'accesorios', precio: 12990, stock: 0,
  imagen: '/img/logo-mascomarket.jpg', descripcion: 'Correa extensible de 5 metros.',
};
export const PRODUCTOS: Producto[] = [PERRO, GATO, CORREA];

export const CARRITO: ItemCarrito[] = [
  { producto: PERRO, cantidad: 2 },
  { producto: GATO, cantidad: 1 },
];

// MOCK de fetch: crea una respuesta falsa como la que devolvería la API
export function respuestaFalsa(datos: unknown, status = 200): Response {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
