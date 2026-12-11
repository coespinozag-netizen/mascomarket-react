import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router';
import type { ItemCarrito } from '../types/Carrito';
import type { UsuarioSesion } from '../types/Usuario';
import type { DatosDespacho, Orden } from '../types/Orden';
import { calcularTotal } from '../utils/carrito';
import { formatearPrecio } from '../utils/formato';
import { validarDespacho } from '../utils/validaciones';
import type { Errores } from '../utils/validaciones';
import { COMUNAS_SUGERIDAS } from '../utils/comunas';

interface PaginaCheckoutProps {
  items: ItemCarrito[];
  usuario: UsuarioSesion | null;
  onFinalizarCompra: (despacho: DatosDespacho) => Promise<Orden>;
}

export default function PaginaCheckout({ items, usuario, onFinalizarCompra }: PaginaCheckoutProps) {
  const [datos, setDatos] = useState<DatosDespacho>({ direccion: '', comuna: '', telefono: '' });
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');
  const [orden, setOrden] = useState<Orden | null>(null);

  function manejarCambio(e: ChangeEvent<HTMLInputElement>) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    const nuevosErrores = validarDespacho(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    try {
      setEnviando(true);
      setErrorServidor('');
      setOrden(await onFinalizarCompra(datos));
    } catch (error) {
      setErrorServidor(error instanceof Error ? error.message : 'No se pudo procesar la compra');
    } finally {
      setEnviando(false);
    }
  }

  if (orden) {
    return (
      <section className="container py-5 text-center" aria-live="polite">
        <div className="alert alert-success">
          <h1 className="h4">¡Gracias por tu compra, {usuario?.nombre}! 🐾</h1>
          <p className="mb-0">
            Orden N° {orden.id}: pagaste {formatearPrecio(orden.total)}. Enviaremos tu pedido a {orden.direccion}, {orden.comuna}.
          </p>
        </div>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/mis-compras" className="btn btn-outline-market">Ver mis compras</Link>
          <Link to="/productos" className="btn btn-masco">Volver a la tienda</Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container py-5 text-center">
        <h1 className="h2">No hay productos para pagar</h1>
        <Link to="/productos" className="btn btn-masco mt-2">Ver catálogo</Link>
      </section>
    );
  }

  const clase = (campo: keyof DatosDespacho) => `form-control ${errores[campo] ? 'is-invalid' : ''}`;

  return (
    <section className="container py-4" aria-labelledby="titulo-checkout">
      <h1 id="titulo-checkout" className="h2 mb-4">Finalizar compra</h1>
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}

          <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm" autoComplete="on">
            <h2 className="h5 mb-3">Datos de despacho</h2>
            <p className="small text-muted">Compras como <strong>{usuario?.nombre}</strong> ({usuario?.email}).</p>
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="direccion" className="form-label">Dirección</label>
                <input id="direccion" name="direccion" className={clase('direccion')} placeholder="Calle y número"
                  autoComplete="street-address" value={datos.direccion} onChange={manejarCambio} required />
                <div className="invalid-feedback">{errores.direccion}</div>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="comuna" className="form-label">Comuna</label>
                <input id="comuna" name="comuna" className={clase('comuna')} list="lista-comunas"
                  autoComplete="address-level2" value={datos.comuna} onChange={manejarCambio} required />
                <datalist id="lista-comunas">
                  {COMUNAS_SUGERIDAS.map((c) => <option key={c} value={c} />)}
                </datalist>
                <div className="invalid-feedback">{errores.comuna}</div>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="telefono" className="form-label">Teléfono</label>
                <input id="telefono" name="telefono" type="tel" className={clase('telefono')} placeholder="+56 9 1234 5678"
                  autoComplete="tel" inputMode="tel" value={datos.telefono} onChange={manejarCambio} required />
                <div className="invalid-feedback">{errores.telefono}</div>
              </div>
            </div>
            <button type="submit" className="btn btn-masco btn-lg mt-4" disabled={enviando}>
              {enviando ? 'Procesando...' : 'Confirmar compra'}
            </button>
          </form>
        </div>

        <aside className="col-12 col-lg-5" aria-label="Resumen del pedido">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5">Tu pedido</h2>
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
              <p className="small text-muted mb-0 mt-2">El total final lo confirma el servidor con los precios vigentes.</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
