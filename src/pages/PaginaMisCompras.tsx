import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Orden } from '../types/Orden';
import { obtenerMisOrdenes } from '../services/ordenes';
import { formatearPrecio, formatearFecha } from '../utils/formato';

export default function PaginaMisCompras() {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerMisOrdenes()
      .then(setOrdenes)
      .catch((e) => setError(e instanceof Error ? e.message : 'No se pudieron cargar tus compras'))
      .finally(() => setCargando(false));
  }, []);

  return (
    <section className="container py-4" aria-labelledby="titulo-compras">
      <h1 id="titulo-compras" className="h2 mb-4">Mis compras</h1>

      {cargando && <p>Cargando tus compras...</p>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {!cargando && !error && ordenes.length === 0 && (
        <div className="text-center py-4">
          <p className="text-muted">Todavía no tienes compras.</p>
          <Link to="/productos" className="btn btn-masco">Ir a la tienda</Link>
        </div>
      )}

      {ordenes.map((orden) => (
        <article key={orden.id} className="card shadow-sm mb-3" data-testid="orden">
          <div className="card-header d-flex flex-wrap justify-content-between gap-2">
            <strong>Orden N° {orden.id}</strong>
            <time dateTime={orden.fecha}>{formatearFecha(orden.fecha)}</time>
          </div>
          <div className="card-body">
            <ul className="list-unstyled mb-2">
              {orden.items.map((item) => (
                <li key={item.productoId}>
                  {item.cantidad} × {item.nombre} — {formatearPrecio(item.subtotal)}
                </li>
              ))}
            </ul>
            <p className="small text-muted mb-1">Despacho: {orden.direccion}, {orden.comuna} · {orden.telefono}</p>
            <p className="fw-bold text-masco mb-0">Total: {formatearPrecio(orden.total)}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
