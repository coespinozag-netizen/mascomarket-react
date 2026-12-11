import type { Categoria, NuevoProducto, Producto } from '../types/Producto';
import { peticion } from './api';

export function obtenerProductos(): Promise<Producto[]> {
  return peticion<Producto[]>('/productos');
}

export function obtenerProducto(id: number): Promise<Producto> {
  return peticion<Producto>(`/productos/${id}`);
}

export function crearProducto(nuevo: NuevoProducto): Promise<Producto> {
  return peticion<Producto>('/productos', { method: 'POST', body: JSON.stringify(nuevo) });
}

export function actualizarProducto(id: number, datos: NuevoProducto): Promise<Producto> {
  return peticion<Producto>(`/productos/${id}`, { method: 'PUT', body: JSON.stringify(datos) });
}

export function eliminarProducto(id: number): Promise<void> {
  return peticion<void>(`/productos/${id}`, { method: 'DELETE' });
}

export function obtenerCategorias(): Promise<Categoria[]> {
  return peticion<Categoria[]>('/categorias');
}
