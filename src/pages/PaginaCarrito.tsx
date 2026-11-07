import { Link } from 'react-router';
import type { ItemCarrito } from '../types/Carrito';
import { calcularTotal } from '../utils/carrito';
import { formatearPrecio } from '../utils/formato';

interface PaginaCarritoProps {
  items: ItemCarrito[];
  onCambiarCantidad: (idProducto: number, cantidad: number) => void;
  onQuitar: (idProducto: number) => void;
  onVaciar: () => void;
}

export default function PaginaCarrito({ items, onCambiarCantidad, onQuitar, onVaciar }: PaginaCarritoProps) {
  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2>Tu carrito está vacío 🛒</h2>
        <p className="text-muted">Agrega productos desde el catálogo.</p>
        <Link to="/productos" className="btn btn-masco">Ver catálogo</Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="mb-4">Tu carrito de compras</h2>

      <div className="row g-4">
        {/* Lista de productos: 8 columnas en escritorio, todo el ancho en celular */}
        <div className="col-12 col-lg-8">
          {/* table-responsive: en celular la tabla se puede desplazar hacia el lado */}
          <div className="table-responsive">
            <table className="table align-middle bg-white shadow-sm">
              <thead className="table-light">
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th className="text-center">Cantidad</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ producto, cantidad }) => (
                  <tr key={producto.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img src={producto.imagen} alt={producto.nombre} width={56} height={42} className="rounded object-fit-cover" />
                        <span>{producto.nombre}</span>
                      </div>
                    </td>
                    <td>{formatearPrecio(producto.precio)}</td>
                    <td>
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          aria-label={`Restar ${producto.nombre}`}
                          onClick={() => onCambiarCantidad(producto.id, cantidad - 1)}
                        >
                          −
                        </button>
                        <span className="btn btn-light disabled" data-testid={`cantidad-${producto.id}`}>{cantidad}</span>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          aria-label={`Sumar ${producto.nombre}`}
                          disabled={cantidad >= producto.stock}
                          onClick={() => onCambiarCantidad(producto.id, cantidad + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="fw-semibold">{formatearPrecio(producto.precio * cantidad)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        aria-label={`Quitar ${producto.nombre}`}
                        onClick={() => onQuitar(producto.id)}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" className="btn btn-link text-danger px-0" onClick={onVaciar}>
            Vaciar carrito
          </button>
        </div>

        {/* Resumen */}
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Resumen</h5>
              <div className="d-flex justify-content-between fs-5 my-3">
                <span>Total:</span>
                <strong className="text-masco" data-testid="total-carrito">{formatearPrecio(calcularTotal(items))}</strong>
              </div>
              <div className="d-grid gap-2">
                <Link to="/checkout" className="btn btn-masco">Ir a pagar</Link>
                <Link to="/productos" className="btn btn-outline-market">Seguir comprando</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}