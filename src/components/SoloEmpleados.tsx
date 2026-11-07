import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { UsuarioSesion } from '../types/Usuario';

interface SoloEmpleadosProps {
  usuario: UsuarioSesion | null;
  children: ReactNode;
}

export default function SoloEmpleados({ usuario, children }: SoloEmpleadosProps) {
  if (usuario?.rol !== 'empleado') {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-warning">🔒 Esta sección es solo para empleados de MascoMarket.</div>
        <Link to="/login" className="btn btn-masco">Ingresar como empleado</Link>
      </div>
    );
  }
  return <>{children}</>;
}