import { useState } from 'react';
import { Link } from 'react-router';
import type { Producto } from '../types/Producto';
import { capitalizar, formatearPrecio } from '../utils/formato';

interface PaginaAdminProps {
  productos: Producto[];
  onEliminar: (id: number) => Promise<void>;
}

export default function PaginaAdmin({ productos, onEliminar }: PaginaAdminProps) {
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function manejarEliminar(producto: Producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      setError('');
      await onEliminar(producto.id);
      setMensaje(`Se eliminó "${producto.nombre}"`);
    } catch {
      setError('No se pudo eliminar el producto');
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="mb-0">Gestión de inventario</h2>
        <Link to="/admin/nuevo" className="btn btn-masco">+ Nuevo producto</Link>
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {/* table-responsive: en celular la tabla se desplaza hacia el lado */}
      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white shadow-sm">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>
                  <img src={p.imagen} alt={p.nombre} width={56} height={42} className="rounded object-fit-cover" />
                </td>
                <td>{p.nombre}</td>
                <td>{capitalizar(p.categoria)}</td>
                <td>{formatearPrecio(p.precio)}</td>
                <td>
                  {/* Stock bajo (menos de 5) en rojo */}
                  <span className={`badge ${p.stock < 5 ? 'text-bg-danger' : 'text-bg-success'}`}>{p.stock}</span>
                </td>
                <td className="text-end text-nowrap">
                  <Link to={`/admin/editar/${p.id}`} className="btn btn-sm btn-outline-market me-2">Editar</Link>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => manejarEliminar(p)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {productos.length === 0 && <p className="text-muted">No hay productos registrados.</p>}
    </div>
  );
}