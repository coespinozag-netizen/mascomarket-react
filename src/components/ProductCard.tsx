import { Link } from 'react-router';
import type { Producto } from '../types/Producto';
import { capitalizar, formatearPrecio } from '../utils/formato';

interface ProductCardProps {
  producto: Producto;
  onAgregar: (producto: Producto) => void;
}

export default function ProductCard({ producto, onAgregar }: ProductCardProps) {
  const sinStock = producto.stock <= 0;

  return (
    <article className="card h-100 shadow-sm producto-card">
      <img src={producto.imagen} className="card-img-top" alt={producto.nombre} loading="lazy" />

      <div className="card-body d-flex flex-column">
        <span className="badge bg-market align-self-start mb-2">{capitalizar(producto.categoria)}</span>
        <h3 className="card-title h5">{producto.nombre}</h3>
        <p className="fs-5 fw-bold text-masco mb-1">{formatearPrecio(producto.precio)}</p>
        <p className={`small mb-3 ${sinStock ? 'text-danger fw-semibold' : 'text-muted'}`}>
          {sinStock ? 'Sin stock' : `Stock disponible: ${producto.stock}`}
        </p>

        <div className="mt-auto d-grid gap-2">
          <button
            type="button"
            className="btn btn-masco"
            disabled={sinStock}
            onClick={() => onAgregar(producto)}
          >
            {sinStock ? 'Agotado' : 'Agregar al carrito'}
          </button>
          <Link to={`/producto/${producto.id}`} className="btn btn-outline-market">
            Ver detalle
          </Link>
        </div>
      </div>
    </article>
  );
}
