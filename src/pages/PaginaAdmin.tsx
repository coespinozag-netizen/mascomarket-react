import { useState } from 'react';
import { Link } from 'react-router';
import type { Producto } from '../types/Producto';
import { capitalizar, formatearPrecio } from '../utils/formato';
import VentasAdmin from '../components/VentasAdmin';

interface PaginaAdminProps {
  productos: Producto[];
  onEliminar: (id: number) => Promise<void>;
}

type Pestana = 'inventario' | 'ventas';

export default function PaginaAdmin({ productos, onEliminar }: PaginaAdminProps) {
  const [pestana, setPestana] = useState<Pestana>('inventario');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function manejarEliminar(producto: Producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      setError('');
      setMensaje('');
      await onEliminar(producto.id);
      setMensaje(`Se eliminó "${producto.nombre}"`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar el producto');
    }
  }

  return (
    <section className="container py-4" aria-labelledby="titulo-admin">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 id="titulo-admin" className="h2 mb-0">Panel de administración</h1>
        {pestana === 'inventario' && <Link to="/admin/nuevo" className="btn btn-masco">+ Nuevo producto</Link>}
      </div>

      <ul className="nav nav-tabs mb-3" role="tablist">
        <li className="nav-item" role="presentation">
          <button type="button" role="tab" aria-selected={pestana === 'inventario'}
            className={`nav-link ${pestana === 'inventario' ? 'active' : ''}`} onClick={() => setPestana('inventario')}>
            Inventario
          </button>
        </li>
        <li className="nav-item" role="presentation">
          <button type="button" role="tab" aria-selected={pestana === 'ventas'}
            className={`nav-link ${pestana === 'ventas' ? 'active' : ''}`} onClick={() => setPestana('ventas')}>
            Ventas
          </button>
        </li>
      </ul>

      {pestana === 'ventas' ? (
        <VentasAdmin />
      ) : (
        <>
          {mensaje && <div className="alert alert-success">{mensaje}</div>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <div className="table-responsive">
            <table className="table table-hover align-middle bg-white shadow-sm">
              <caption className="visually-hidden">Inventario de productos</caption>
              <thead className="table-light">
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Imagen</th>
                  <th scope="col">Nombre</th>
                  <th scope="col">Categoría</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Stock</th>
                  <th scope="col" className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td><img src={p.imagen} alt={p.nombre} width={56} height={42} className="rounded object-fit-cover" /></td>
                    <td>{p.nombre}</td>
                    <td>{capitalizar(p.categoria)}</td>
                    <td>{formatearPrecio(p.precio)}</td>
                    <td>

                      <span className={`badge ${p.stock < 5 ? 'text-bg-danger' : 'text-bg-success'}`}>{p.stock}</span>
                    </td>
                    <td className="text-end text-nowrap">
                      <Link to={`/admin/editar/${p.id}`} className="btn btn-sm btn-outline-market me-2">Editar</Link>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => manejarEliminar(p)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {productos.length === 0 && <p className="text-muted">No hay productos registrados.</p>}
        </>
      )}
    </section>
  );
}
