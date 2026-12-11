import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ProductCard from '../components/ProductCard';
import type { Categoria, Producto } from '../types/Producto';
import { capitalizar } from '../utils/formato';

interface PaginaCatalogoProps {
  productos: Producto[];
  categorias: Categoria[];
  cargando: boolean;
  onAgregar: (producto: Producto) => void;
}

export default function PaginaCatalogo({ productos, categorias, cargando, onAgregar }: PaginaCatalogoProps) {
  const [searchParams] = useSearchParams();
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<string>(searchParams.get('categoria') ?? 'todos');

  const texto = busqueda.trim().toLowerCase();
  const filtrados = productos.filter(
    (p) => (filtro === 'todos' || p.categoria === filtro) && p.nombre.toLowerCase().includes(texto),
  );

  const opciones = ['todos', ...categorias.map((c) => c.nombre)];

  return (
    <section className="container py-4" aria-labelledby="titulo-catalogo">
      <h1 id="titulo-catalogo" className="h2 mb-4">Nuestros productos</h1>

      <form className="row g-3 align-items-center mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="col-12 col-md-5">
          <label htmlFor="buscador" className="visually-hidden">Buscar productos</label>

          <input
            id="buscador"
            type="search"
            className="form-control"
            placeholder="🔍 Buscar productos por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar productos"
            list="sugerencias-productos"
            autoComplete="off"
          />
          <datalist id="sugerencias-productos">
            {productos.map((p) => <option key={p.id} value={p.nombre} />)}
          </datalist>
        </div>
        <div className="col-12 col-md-7 d-flex flex-wrap gap-2 justify-content-md-end" role="group" aria-label="Filtrar por categoría">
          {opciones.map((opcion) => (
            <button
              key={opcion}
              type="button"
              className={`btn ${filtro === opcion ? 'btn-masco' : 'btn-outline-market'}`}
              aria-pressed={filtro === opcion}
              onClick={() => setFiltro(opcion)}
            >
              {capitalizar(opcion)}
            </button>
          ))}
        </div>
      </form>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-secondary" role="status"></div>
          <p className="mt-2">Cargando productos...</p>
        </div>
      ) : (
        <>
          <p className="text-muted" data-testid="resultado" aria-live="polite">
            {filtrados.length} producto(s) encontrado(s)
          </p>

          {filtrados.length === 0 ? (
            <div className="alert alert-info">No encontramos productos con esos filtros.</div>
          ) : (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
              {filtrados.map((producto) => (
                <div className="col" key={producto.id}>
                  <ProductCard producto={producto} onAgregar={onAgregar} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
