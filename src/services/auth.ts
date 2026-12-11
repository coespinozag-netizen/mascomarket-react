import type { RespuestaAuth, UsuarioSesion } from '../types/Usuario';
import { guardarToken, peticion } from './api';

export async function iniciarSesion(email: string, password: string): Promise<UsuarioSesion> {
  const respuesta = await peticion<RespuestaAuth>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  guardarToken(respuesta.token);
  return respuesta.usuario;
}

export async function registrarUsuario(nombre: string, email: string, password: string): Promise<UsuarioSesion> {
  const respuesta = await peticion<RespuestaAuth>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nombre, email, password }),
  });
  guardarToken(respuesta.token);
  return respuesta.usuario;
}

export function obtenerUsuarioActual(): Promise<UsuarioSesion> {
  return peticion<UsuarioSesion>('/auth/me');
}

export function cerrarSesion(): void {
  guardarToken(null);
}
