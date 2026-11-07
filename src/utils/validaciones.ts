import type { NuevoProducto } from '../types/Producto';
import { CATEGORIAS } from '../types/Producto';

export type Errores = Record<string, string>;

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function esEmailValido(email: string): boolean {
  return REGEX_EMAIL.test(email.trim());
}

export function validarProducto(datos: NuevoProducto): Errores {
  const errores: Errores = {};
  if (!datos.nombre.trim()) errores.nombre = 'El nombre es obligatorio';
  else if (datos.nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  if (!CATEGORIAS.includes(datos.categoria)) errores.categoria = 'Selecciona una categoría válida';
  if (!Number.isFinite(datos.precio) || datos.precio <= 0) errores.precio = 'El precio debe ser mayor a 0';
  if (!Number.isInteger(datos.stock) || datos.stock < 0) errores.stock = 'El stock debe ser un número entero mayor o igual a 0';
  if (!datos.imagen.trim()) errores.imagen = 'La URL de la imagen es obligatoria';
  else if (!/^https?:\/\/|^\//.test(datos.imagen.trim())) errores.imagen = 'La imagen debe ser una URL (http...) o una ruta (/img/...)';
  if (datos.descripcion.trim().length < 10) errores.descripcion = 'La descripción debe tener al menos 10 caracteres';
  return errores;
}

export function validarLogin(email: string, password: string): Errores {
  const errores: Errores = {};
  if (!email.trim()) errores.email = 'El correo es obligatorio';
  else if (!esEmailValido(email)) errores.email = 'El correo no tiene un formato válido';
  if (!password) errores.password = 'La contraseña es obligatoria';
  return errores;
}

export function validarRegistro(nombre: string, email: string, password: string): Errores {
  const errores: Errores = {};
  if (nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  if (!email.trim()) errores.email = 'El correo es obligatorio';
  else if (!esEmailValido(email)) errores.email = 'El correo no tiene un formato válido';
  if (password.length < 6) errores.password = 'La contraseña debe tener al menos 6 caracteres';
  return errores;
}

export interface DatosDespacho {
  nombre: string;
  email: string;
  direccion: string;
  comuna: string;
  telefono: string;
}

export function validarDespacho(datos: DatosDespacho): Errores {
  const errores: Errores = {};
  if (datos.nombre.trim().length < 3) errores.nombre = 'Ingresa tu nombre completo';
  if (!esEmailValido(datos.email)) errores.email = 'Ingresa un correo válido';
  if (datos.direccion.trim().length < 5) errores.direccion = 'Ingresa una dirección válida';
  if (!datos.comuna.trim()) errores.comuna = 'La comuna es obligatoria';
  if (!/^\+?56\s?9\s?\d{4}\s?\d{4}$/.test(datos.telefono.trim())) errores.telefono = 'Formato: +56 9 1234 5678';
  return errores;
}