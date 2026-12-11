import { useState } from 'react';
import { Link, useParams } from 'react-router';
import type { Producto } from '../types/Producto';
import { capitalizar, formatearPrecio } from '../utils/formato';

interface PaginaDetalleProps {
  productos: Producto[];
  cargando: boolean;
  onAgregar: (producto: Producto, cantidad: number) => void;
}

export default function PaginaDetalle({ productos, cargando, onAgregar }: PaginaDetalleProps) {
  const { id } = useParams();
  const producto = productos.find((p) => p.id === Number(id));

  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState('');

  if (cargando) {
    return <div className="container py-5 text-center">Cargando...</div>;
  }

  if (!producto) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">No existe un producto con id {id}.</div>
        <Link to="/productos" className="btn btn-outline-market">← Volver al catálogo</Link>
      </div>
    );
  }

  const sinStock = producto.stock <= 0;

  function manejarAgregar() {
    if (!producto) return;
    onAgregar(producto, cantidad);
    setMensaje(`Agregaste ${cantidad} unidad(es) de "${producto.nombre}" al carrito.`);
  }

  return (
    <div className="container py-4">
      <Link to="/productos" className="btn btn-link text-market px-0 mb-3">← Volver al catálogo</Link>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}

      <div className="row g-4">
        <div className="col-12 col-md-6">
          <img src={producto.imagen} alt={producto.nombre} className="img-fluid rounded shadow-sm w-100" />
        </div>
        <div className="col-12 col-md-6">
          <span className="badge bg-market mb-2">{capitalizar(producto.categoria)}</span>
          <h1 className="h2">{producto.nombre}</h1>
          <p className="display-6 fw-bold text-masco">{formatearPrecio(producto.precio)}</p>
          <p>{producto.descripcion}</p>
          <p className={sinStock ? 'text-danger fw-semibold' : 'text-muted'}>
            {sinStock ? 'Sin stock' : `Stock disponible: ${producto.stock}`}
          </p>

          {!sinStock && (
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <label htmlFor="cantidad" className="form-label mb-0">Cantidad:</label>
              <input
                id="cantidad"
                type="number"
                className="form-control"
                style={{ width: '100px' }}
                min={1}
                max={producto.stock}
                value={cantidad}
                onChange={(e) => {
                  const valor = Number(e.target.value);
                  setCantidad(Math.max(1, Math.min(valor || 1, producto.stock)));
                }}
              />
              <button type="button" className="btn btn-masco" onClick={manejarAgregar}>
                Agregar al carrito
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
