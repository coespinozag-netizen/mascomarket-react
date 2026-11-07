export type Rol = 'cliente' | 'empleado';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
}

export type NuevoUsuario = Omit<Usuario, 'id'>;

export type UsuarioSesion = Omit<Usuario, 'password'>;