import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import type { UsuarioSesion } from '../types/Usuario';

interface NavbarProps {
  cantidadCarrito: number;
  usuario: UsuarioSesion | null;
  onCerrarSesion: () => void;
}

export default function Navbar({ cantidadCarrito, usuario, onCerrarSesion }: NavbarProps) {
  // Estado propio del Navbar: si el menú está abierto o cerrado (solo se nota en celulares)
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);


  const claseEnlace = ({ isActive }: { isActive: boolean }) =>
    'nav-link' + (isActive ? ' active fw-semibold' : '');

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
      <div className="container">
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2" onClick={cerrarMenu}>
          <img
            src="/img/logo-mascomarket.jpg"
            alt="Logo MascoMarket"
            width={48}
            height={48}
            className="rounded-circle"
          />
          <span className="brand-name fs-3">
            <span className="text-masco">Masco</span>
            <span className="text-market">Market</span>
          </span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-label="Abrir menú"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className={`collapse navbar-collapse ${menuAbierto ? 'show' : ''}`} data-testid="menu">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li className="nav-item">
              <NavLink to="/" end className={claseEnlace} onClick={cerrarMenu}>
                Inicio
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/productos" className={claseEnlace} onClick={cerrarMenu}>
                Productos
              </NavLink>
            </li>

            {usuario?.rol === 'empleado' && (
              <li className="nav-item">
                <NavLink to="/admin" className={claseEnlace} onClick={cerrarMenu}>
                  Panel Admin
                </NavLink>
              </li>
            )}

            {usuario ? (
              <>
                <li className="nav-item">
                  <span className="navbar-text me-lg-2">Hola, {usuario.nombre}</span>
                </li>
                <li className="nav-item my-2 my-lg-0">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      onCerrarSesion();
                      cerrarMenu();
                    }}
                  >
                    Cerrar sesión
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <NavLink to="/login" className={claseEnlace} onClick={cerrarMenu}>
                  Ingresar / Registro
                </NavLink>
              </li>
            )}

            <li className="nav-item">
              <NavLink to="/carrito" className="btn btn-masco ms-lg-2" onClick={cerrarMenu} aria-label="Ver carrito">
                🛒 <span className="badge bg-light text-dark ms-1" data-testid="contador-carrito">{cantidadCarrito}</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}