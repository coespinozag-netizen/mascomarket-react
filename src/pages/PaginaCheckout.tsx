import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router';
import type { ItemCarrito } from '../types/Carrito';
import type { UsuarioSesion } from '../types/Usuario';
import { calcularTotal } from '../utils/carrito';
import { formatearPrecio } from '../utils/formato';
import { validarDespacho } from '../utils/validaciones';
import type { DatosDespacho, Errores } from '../utils/validaciones';

interface PaginaCheckoutProps {
  items: ItemCarrito[];
  usuario: UsuarioSesion | null;
  onFinalizarCompra: () => Promise<void>;
}

export default function PaginaCheckout({ items, usuario, onFinalizarCompra }: PaginaCheckoutProps) {
  const [datos, setDatos] = useState<DatosDespacho>({
    nombre: usuario?.nombre ?? '',
    email: usuario?.email ?? '',
    direccion: '',
    comuna: '',
    telefono: '',
  });
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');
  const [totalPagado, setTotalPagado] = useState<number | null>(null);
  function manejarCambio(e: ChangeEvent<HTMLInputElement>) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();                       // evita que el navegador recargue la página
    const nuevosErrores = validarDespacho(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;   // hay errores: no se envía

    try {
      setEnviando(true);
      const total = calcularTotal(items);
      await onFinalizarCompra();
      setTotalPagado(total);
    } catch {
      setErrorServidor('No se pudo procesar la compra. Inténtalo nuevamente.');
    } finally {
      setEnviando(false);
    }
  }

  if (totalPagado !== null) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-success">
          <h2 className="h4">¡Gracias por tu compra, {datos.nombre}! 🐾</h2>
          <p className="mb-0">
            Pagaste {formatearPrecio(totalPagado)}. Enviaremos tu pedido a {datos.direccion}, {datos.comuna}.
          </p>
        </div>
        <Link to="/productos" className="btn btn-masco">Volver a la tienda</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2>No hay productos para pagar</h2>
        <Link to="/productos" className="btn btn-masco mt-2">Ver catálogo</Link>
      </div>
    );
  }

  const clase = (campo: keyof DatosDespacho) => `form-control ${errores[campo] ? 'is-invalid' : ''}`;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Finalizar compra</h2>
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          {errorServidor && <div className="alert alert-danger">{errorServidor}</div>}

          <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm">
            <h5 className="mb-3">Datos de despacho</h5>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label htmlFor="nombre" className="form-label">Nombre completo</label>
                <input id="nombre" name="nombre" className={clase('nombre')} value={datos.nombre} onChange={manejarCambio} />
                <div className="invalid-feedback">{errores.nombre}</div>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="email" className="form-label">Correo electrónico</label>
                <input id="email" name="email" type="email" className={clase('email')} value={datos.email} onChange={manejarCambio} />
                <div className="invalid-feedback">{errores.email}</div>
              </div>
              <div className="col-12">
                <label htmlFor="direccion" className="form-label">Dirección</label>
                <input id="direccion" name="direccion" className={clase('direccion')} value={datos.direccion} onChange={manejarCambio} />
                <div className="invalid-feedback">{errores.direccion}</div>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="comuna" className="form-label">Comuna</label>
                <input id="comuna" name="comuna" className={clase('comuna')} value={datos.comuna} onChange={manejarCambio} />
                <div className="invalid-feedback">{errores.comuna}</div>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="telefono" className="form-label">Teléfono</label>
                <input id="telefono" name="telefono" className={clase('telefono')} placeholder="+56 9 1234 5678" value={datos.telefono} onChange={manejarCambio} />
                <div className="invalid-feedback">{errores.telefono}</div>
              </div>
            </div>
            <button type="submit" className="btn btn-masco btn-lg mt-4" disabled={enviando}>
              {enviando ? 'Procesando...' : 'Confirmar compra'}
            </button>
          </form>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Tu pedido</h5>
              <ul className="list-group list-group-flush">
                {items.map(({ producto, cantidad }) => (
                  <li key={producto.id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{cantidad} × {producto.nombre}</span>
                    <span>{formatearPrecio(producto.precio * cantidad)}</span>
                  </li>
                ))}
              </ul>
              <div className="d-flex justify-content-between fs-5 mt-3">
                <span>Total:</span>
                <strong className="text-masco">{formatearPrecio(calcularTotal(items))}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}