import { Link } from 'react-router';
import ProductCard from '../components/ProductCard';
import type { Categoria, Producto } from '../types/Producto';
import { capitalizar } from '../utils/formato';

interface PaginaInicioProps {
  productos: Producto[];
  categorias: Categoria[];
  onAgregar: (producto: Producto) => void;
}

const DESCRIPCIONES: Record<string, string> = {
  perros: 'Alimentos, snacks, camas y juguetes',
  gatos: 'Alimentos, arena, rascadores y juguetes',
  accesorios: 'Correas, collares, comederos y más',
};

export default function PaginaInicio({ productos, categorias, onAgregar }: PaginaInicioProps) {
  const destacados = productos.filter((p) => p.stock > 0).slice(0, 3);

  return (
    <>

      <section className="hero text-white py-5" aria-labelledby="titulo-hero">
        <div className="container py-lg-4">
          <div className="row align-items-center gy-4">
            <div className="col-12 col-lg-7 text-center text-lg-start">
              <h1 id="titulo-hero" className="display-5 fw-bold">Todo para consentir a tu compañero</h1>
              <p className="lead">Encuentra los mejores alimentos, accesorios y juguetes con envíos a todo el país.</p>
              <Link to="/productos" className="btn btn-masco btn-lg mt-2">Ver catálogo</Link>
            </div>
            <div className="col-12 col-lg-5 text-center">
              <img src="/img/logo-mascomarket.jpg" alt="Logo MascoMarket" className="hero-logo rounded-circle shadow" />
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">

        <section className="mb-5" aria-labelledby="titulo-categorias">
          <h2 id="titulo-categorias" className="mb-4 text-center">Compra por categoría</h2>
          <div className="row g-4">
            {categorias.map((c) => (
              <div className="col-12 col-md-4" key={c.id}>
                <Link to={`/productos?categoria=${c.nombre}`} className="card categoria-card h-100 text-center text-decoration-none shadow-sm">
                  <div className="card-body py-4">
                    <div className="display-4" aria-hidden="true">{c.icono}</div>
                    <h3 className="h5 mt-2 text-market">{capitalizar(c.nombre)}</h3>
                    <p className="text-muted small mb-0">{DESCRIPCIONES[c.nombre] ?? 'Productos seleccionados para tu mascota'}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-5" aria-labelledby="titulo-destacados">
          <h2 id="titulo-destacados" className="mb-4 text-center">Productos destacados</h2>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
            {destacados.map((producto) => (
              <div className="col" key={producto.id}>
                <ProductCard producto={producto} onAgregar={onAgregar} />
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="titulo-video">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-5">
              <h2 id="titulo-video">Conoce MascoMarket</h2>
              <p className="text-muted">
                Recorre en 20 segundos nuestras categorías y productos más vendidos. Despachamos a todo Chile y
                nuestros empleados actualizan el stock en tiempo real.
              </p>
              <Link to="/productos" className="btn btn-outline-market">Ir a la tienda</Link>
            </div>
            <figure className="col-12 col-lg-7 mb-0">

              <div className="ratio ratio-16x9 rounded overflow-hidden shadow-sm">
                <video controls preload="metadata" poster="/video/poster-mascomarket.jpg" aria-describedby="desc-video">
                  <source src="/video/mascomarket.mp4" type="video/mp4" />
                  Tu navegador no puede reproducir videos. <a href="/video/mascomarket.mp4">Descarga el video</a>.
                </video>
              </div>
              <figcaption id="desc-video" className="small text-muted mt-2">Video de presentación de MascoMarket.</figcaption>
            </figure>
          </div>
        </section>
      </div>
    </>
  );
}
