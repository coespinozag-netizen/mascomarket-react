import { Link } from 'react-router';
import ProductCard from '../components/ProductCard';
import type { Producto } from '../types/Producto';

interface PaginaInicioProps {
  productos: Producto[];
  onAgregar: (producto: Producto) => void;
}

const CATEGORIAS_INICIO = [
  { categoria: 'perros', titulo: 'Perros', icono: '🐶', texto: 'Alimentos, snacks y cuidado' },
  { categoria: 'gatos', titulo: 'Gatos', icono: '🐱', texto: 'Alimentos, arena y juguetes' },
  { categoria: 'accesorios', titulo: 'Accesorios', icono: '🦴', texto: 'Correas, camas y rascadores' },
];

export default function PaginaInicio({ productos, onAgregar }: PaginaInicioProps) {
  const destacados = productos.filter((p) => p.stock > 0).slice(0, 3);

  return (
    <>
      {/* Banner principal */}
      <section className="hero text-white py-5">
        <div className="container py-lg-4">
          <div className="row align-items-center gy-4">
            <div className="col-12 col-lg-7 text-center text-lg-start">
              <h1 className="display-5 fw-bold">Todo para consentir a tu compañero</h1>
              <p className="lead">Encuentra los mejores alimentos, accesorios y juguetes con envíos a todo el país.</p>
              <Link to="/productos" className="btn btn-masco btn-lg mt-2">
                Ver catálogo
              </Link>
            </div>
            <div className="col-12 col-lg-5 text-center">
              <img src="/img/logo-mascomarket.jpg" alt="Logo MascoMarket" className="hero-logo rounded-circle shadow" />
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        {/* Categorías */}
        <h2 className="mb-4 text-center">Compra por categoría</h2>
        <div className="row g-4 mb-5">
          {CATEGORIAS_INICIO.map((c) => (
            <div className="col-12 col-md-4" key={c.categoria}>
              <Link to={`/productos?categoria=${c.categoria}`} className="card categoria-card h-100 text-center text-decoration-none shadow-sm">
                <div className="card-body py-4">
                  <div className="display-4">{c.icono}</div>
                  <h5 className="mt-2 text-market">{c.titulo}</h5>
                  <p className="text-muted small mb-0">{c.texto}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Productos destacados */}
        <h2 className="mb-4 text-center">Productos destacados</h2>
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {destacados.map((producto) => (
            <div className="col" key={producto.id}>
              <ProductCard producto={producto} onAgregar={onAgregar} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}