import type { ItemCarrito } from '../types/Carrito';
import type { Producto } from '../types/Producto';

export function agregarAlCarrito(items: ItemCarrito[], producto: Producto, cantidad = 1): ItemCarrito[] {
  if (producto.stock <= 0 || cantidad <= 0) return items;

  const existente = items.find((item) => item.producto.id === producto.id);
  if (existente) {
    return items.map((item) =>
      item.producto.id === producto.id
        ? { ...item, cantidad: Math.min(item.cantidad + cantidad, producto.stock) }
        : item,
    );
  }
  return [...items, { producto, cantidad: Math.min(cantidad, producto.stock) }];
}

export function cambiarCantidad(items: ItemCarrito[], idProducto: number, cantidad: number): ItemCarrito[] {
  if (cantidad <= 0) return quitarDelCarrito(items, idProducto);
  return items.map((item) =>
    item.producto.id === idProducto
      ? { ...item, cantidad: Math.min(cantidad, item.producto.stock) }
      : item,
  );
}

export function quitarDelCarrito(items: ItemCarrito[], idProducto: number): ItemCarrito[] {
  return items.filter((item) => item.producto.id !== idProducto);
}

export function calcularTotal(items: ItemCarrito[]): number {
  return items.reduce((total, item) => total + item.producto.precio * item.cantidad, 0);
}

export function contarUnidades(items: ItemCarrito[]): number {
  return items.reduce((total, item) => total + item.cantidad, 0);
}
