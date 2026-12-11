export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';

const CLAVE_TOKEN = 'mascomarket-token';

export function obtenerToken(): string | null {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function guardarToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(CLAVE_TOKEN, token);
    else localStorage.removeItem(CLAVE_TOKEN);
  } catch {
  }
}

export class ErrorApi extends Error {
  status: number;
  errores: Record<string, string>;

  constructor(status: number, mensaje: string, errores: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.errores = errores;
  }
}

export async function peticion<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const headers = new Headers(opciones.headers);
  if (opciones.body) headers.set('Content-Type', 'application/json');
  const token = obtenerToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${ruta}`, { ...opciones, headers });
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor');
  }

  if (!res.ok) {
    let mensaje = `Error ${res.status}`;
    let errores: Record<string, string> = {};
    try {
      const cuerpo = await res.json();
      if (cuerpo?.message) mensaje = cuerpo.message;
      if (cuerpo?.errors) errores = cuerpo.errors;
    } catch {
    }
    throw new ErrorApi(res.status, mensaje, errores);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
