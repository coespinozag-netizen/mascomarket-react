import type { Producto, NuevoProducto } from '../types/Producto';

const URL = '/api/productos';

export async function obtenerProductos(): Promise<Producto[]> {
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Error ${res.status} al obtener productos`);
  return res.json();
}

export async function obtenerProducto(id: number): Promise<Producto> {
  const res = await fetch(`${URL}/${id}`);
  if (!res.ok) throw new Error(`Error ${res.status} al obtener el producto ${id}`);
  return res.json();
}

export async function crearProducto(nuevo: NuevoProducto): Promise<Producto> {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevo),
  });
  if (!res.ok) throw new Error(`Error ${res.status} al crear el producto`);
  return res.json();
}

export async function actualizarProducto(id: number, datos: NuevoProducto): Promise<Producto> {
  const res = await fetch(`${URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  if (!res.ok) throw new Error(`Error ${res.status} al actualizar el producto`);
  return res.json();
}

export async function eliminarProducto(id: number): Promise<void> {
  const res = await fetch(`${URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`Error ${res.status} al eliminar el producto`);
}