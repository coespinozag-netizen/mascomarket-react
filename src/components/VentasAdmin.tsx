import { useEffect, useState } from 'react';
import type { Orden } from '../types/Orden';
import { obtenerTodasLasOrdenes } from '../services/ordenes';
import { formatearFecha, formatearPrecio } from '../utils/formato';

export default function VentasAdmin() {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerTodasLasOrdenes()
      .then(setOrdenes)
      .catch((e) => setError(e instanceof Error ? e.message : 'No se pudieron cargar las ventas'))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p>Cargando ventas...</p>;
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  if (ordenes.length === 0) return <p className="text-muted">Todavía no hay ventas.</p>;

  const totalVendido = ordenes.reduce((suma, o) => suma + o.total, 0);

  return (
    <>
      <p>
        <strong>{ordenes.length}</strong> venta(s) por un total de <strong className="text-masco">{formatearPrecio(totalVendido)}</strong>.
      </p>
      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white shadow-sm">
          <caption className="visually-hidden">Ventas registradas</caption>
          <thead className="table-light">
            <tr>
              <th scope="col">N°</th>
              <th scope="col">Fecha</th>
              <th scope="col">Cliente</th>
              <th scope="col">Productos</th>
              <th scope="col">Despacho</th>
              <th scope="col" className="text-end">Total</th>
            </tr>
          </thead>
          <tbody>
            {ordenes.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td className="text-nowrap">{formatearFecha(o.fecha)}</td>
                <td>{o.cliente}<br /><span className="small text-muted">{o.email}</span></td>
                <td className="small">{o.items.map((i) => `${i.cantidad} × ${i.nombre}`).join(', ')}</td>
                <td className="small">{o.direccion}, {o.comuna}</td>
                <td className="text-end fw-semibold">{formatearPrecio(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
