export type Rol = 'EMPLEADO' | 'CLIENTE';

export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface RespuestaAuth {
  token: string;
  usuario: UsuarioSesion;
}
