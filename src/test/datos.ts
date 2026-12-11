import type { Categoria, Producto } from '../types/Producto';
import type { ItemCarrito } from '../types/Carrito';
import type { UsuarioSesion } from '../types/Usuario';
import type { Orden } from '../types/Orden';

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

export const CATEGORIAS: Categoria[] = [
  { id: 1, nombre: 'perros', icono: '🐶' },
  { id: 2, nombre: 'gatos', icono: '🐱' },
  { id: 3, nombre: 'accesorios', icono: '🦴' },
];

export const CARRITO: ItemCarrito[] = [
  { producto: PERRO, cantidad: 2 },
  { producto: GATO, cantidad: 1 },
];

export const EMPLEADO: UsuarioSesion = { id: 1, nombre: 'Empleado Demo', email: 'empleado@mascomarket.cl', rol: 'EMPLEADO' };
export const CLIENTE: UsuarioSesion = { id: 2, nombre: 'Cliente Demo', email: 'cliente@mascomarket.cl', rol: 'CLIENTE' };

export const ORDEN: Orden = {
  id: 7, cliente: 'Cliente Demo', email: 'cliente@mascomarket.cl', total: 95970, fecha: '2026-12-11T14:20:00Z',
  direccion: 'Av. Pajaritos 1234', comuna: 'Maipú', telefono: '+56 9 1234 5678',
  items: [
    { productoId: 1, nombre: 'Alimento Perro 15 kg', precioUnitario: 42990, cantidad: 2, subtotal: 85980 },
    { productoId: 2, nombre: 'Arena Sanitaria 10 kg', precioUnitario: 9990, cantidad: 1, subtotal: 9990 },
  ],
};

export function respuestaFalsa(datos: unknown, status = 200): Response {
  return new Response(status === 204 ? null : JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

type RespuestaSimulada = unknown | [number, unknown];
export function simularApi(rutas: Record<string, RespuestaSimulada>): jasmine.Spy {
  return spyOn(window, 'fetch').and.callFake(async (entrada: RequestInfo | URL, opciones?: RequestInit) => {
    const url = typeof entrada === 'string' ? entrada : entrada.toString();
    const clave = `${opciones?.method ?? 'GET'} ${url}`;
    if (!(clave in rutas)) return respuestaFalsa({ status: 404, message: 'Recurso no encontrado' }, 404);
    const valor = rutas[clave];
    if (Array.isArray(valor) && valor.length === 2 && typeof valor[0] === 'number') {
      return respuestaFalsa(valor[1], valor[0]);
    }
    return respuestaFalsa(valor);
  });
}
