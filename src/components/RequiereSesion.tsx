import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { UsuarioSesion } from '../types/Usuario';

interface RequiereSesionProps {
  usuario: UsuarioSesion | null;
  verificando?: boolean;
  children: ReactNode;
}

export default function RequiereSesion({ usuario, verificando = false, children }: RequiereSesionProps) {
  if (verificando) {
    return <div className="container py-5 text-center">Verificando sesión...</div>;
  }
  if (!usuario) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-info">Para continuar debes iniciar sesión o crear una cuenta.</div>
        <Link to="/login" className="btn btn-masco">Ingresar / Registrarme</Link>
      </div>
    );
  }
  return <>{children}</>;
}
