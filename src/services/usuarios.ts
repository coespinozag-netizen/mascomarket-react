import type { Usuario, NuevoUsuario, UsuarioSesion } from '../types/Usuario';

const URL = '/api/usuarios';

function sinPassword(usuario: Usuario): UsuarioSesion {
  const { password: _password, ...resto } = usuario;
  return resto;
}

export async function iniciarSesion(email: string, password: string): Promise<UsuarioSesion | null> {
  const res = await fetch(`${URL}?email=${encodeURIComponent(email)}`);
  if (!res.ok) throw new Error(`Error ${res.status} al iniciar sesión`);
  const encontrados: Usuario[] = await res.json();
  const usuario = encontrados[0];
  if (!usuario || usuario.password !== password) return null;
  return sinPassword(usuario);
}

export async function registrarUsuario(nuevo: NuevoUsuario): Promise<UsuarioSesion> {
  const existe = await fetch(`${URL}?email=${encodeURIComponent(nuevo.email)}`);
  if (!existe.ok) throw new Error(`Error ${existe.status} al registrar`);
  const encontrados: Usuario[] = await existe.json();
  if (encontrados.length > 0) throw new Error('Ya existe una cuenta con ese correo');

  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevo),
  });
  if (!res.ok) throw new Error(`Error ${res.status} al registrar`);
  const creado: Usuario = await res.json();
  return sinPassword(creado);
}