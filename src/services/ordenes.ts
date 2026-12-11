import type { NuevaOrden, Orden } from '../types/Orden';
import { peticion } from './api';

export function crearOrden(orden: NuevaOrden): Promise<Orden> {
  return peticion<Orden>('/ordenes', { method: 'POST', body: JSON.stringify(orden) });
}

export function obtenerMisOrdenes(): Promise<Orden[]> {
  return peticion<Orden[]>('/ordenes/mias');
}

export function obtenerTodasLasOrdenes(): Promise<Orden[]> {
  return peticion<Orden[]>('/ordenes');
}
