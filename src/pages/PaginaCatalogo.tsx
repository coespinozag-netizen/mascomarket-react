import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ProductCard from '../components/ProductCard';
import { CATEGORIAS } from '../types/Producto';
import type { Categoria, Producto } from '../types/Producto';
import { capitalizar } from '../utils/formato';

interface PaginaCatalogoProps {
  productos: Producto[];
  cargando: boolean;
  onAgregar: (producto: Producto) => void;
}

type Filtro = Categoria | 'todos';

export default function PaginaCatalogo({ productos, cargando, onAgregar }: PaginaCatalogoProps) {
  const [searchParams] = useSearchParams();
  const categoriaUrl = searchParams.get('categoria') as Categoria | null;
  const filtroInicial: Filtro = categoriaUrl && CATEGORIAS.includes(categoriaUrl) ? categoriaUrl : 'todos';

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>(filtroInicial);

  const texto = busqueda.trim().toLowerCase();
  const filtrados = productos.filter(
    (p) => (filtro === 'todos' || p.categoria === filtro) && p.nombre.toLowerCase().includes(texto),
  );

  const opciones: Filtro[] = ['todos', ...CATEGORIAS];

  return (
    <div className="container py-4">
      <h2 className="mb-4">Nuestros productos</h2>

      {/* Buscador y filtros: en celular quedan uno bajo el otro; en escritorio, lado a lado */}
      <div className="row g-3 align-items-center mb-4">
        <div className="col-12 col-md-5">
          <input
            type="text"
            className="form-control"
            placeholder="🔍 Buscar productos por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar productos"
          />
        </div>
        <div className="col-12 col-md-7 d-flex flex-wrap gap-2 justify-content-md-end">
          {opciones.map((opcion) => (
            <button
              key={opcion}
              type="button"
              className={`btn ${filtro === opcion ? 'btn-masco' : 'btn-outline-market'}`}
              onClick={() => setFiltro(opcion)}
            >
              {capitalizar(opcion)}
            </button>
          ))}
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-secondary" role="status"></div>
          <p className="mt-2">Cargando productos...</p>
        </div>
      ) : (
        <>
          <p className="text-muted" data-testid="resultado">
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
    </div>
  );
}