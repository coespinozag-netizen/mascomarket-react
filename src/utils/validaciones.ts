import type { NuevoProducto } from '../types/Producto';
import type { DatosDespacho } from '../types/Orden';

export type Errores = Record<string, string>;

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONO = /^\+?56\s?9\s?\d{4}\s?\d{4}$/;

export function esEmailValido(email: string): boolean {
  return REGEX_EMAIL.test(email.trim());
}

export function esPasswordSegura(password: string): boolean {
  return password.length >= 8 && password.length <= 72 && /[a-zA-Z]/.test(password) && /\d/.test(password);
}

export function validarProducto(datos: NuevoProducto): Errores {
  const errores: Errores = {};
  if (!datos.nombre.trim()) errores.nombre = 'El nombre es obligatorio';
  else if (datos.nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  if (!datos.categoria.trim()) errores.categoria = 'Selecciona una categoría';
  if (!Number.isFinite(datos.precio) || datos.precio <= 0) errores.precio = 'El precio debe ser mayor a 0';
  if (!Number.isInteger(datos.stock) || datos.stock < 0) errores.stock = 'El stock debe ser un número entero mayor o igual a 0';
  if (!datos.imagen.trim()) errores.imagen = 'La URL de la imagen es obligatoria';
  else if (!/^(https:\/\/\S+|\/img\/\S+)$/.test(datos.imagen.trim())) errores.imagen = 'Usa una URL https://... o una ruta /img/...';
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

export function validarRegistro(nombre: string, email: string, password: string, confirmacion: string): Errores {
  const errores: Errores = {};
  if (nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  if (!email.trim()) errores.email = 'El correo es obligatorio';
  else if (!esEmailValido(email)) errores.email = 'El correo no tiene un formato válido';
  if (!esPasswordSegura(password)) errores.password = 'Usa entre 8 y 72 caracteres, con letras y números';
  if (confirmacion !== password) errores.confirmacion = 'Las contraseñas no coinciden';
  return errores;
}

export function validarDespacho(datos: DatosDespacho): Errores {
  const errores: Errores = {};
  if (datos.direccion.trim().length < 5) errores.direccion = 'Ingresa una dirección válida (calle y número)';
  if (!datos.comuna.trim()) errores.comuna = 'La comuna es obligatoria';
  if (!REGEX_TELEFONO.test(datos.telefono.trim())) errores.telefono = 'Formato: +56 9 1234 5678';
  return errores;
}
