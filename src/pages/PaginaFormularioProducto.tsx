import { Link, useNavigate, useParams } from 'react-router';
import FormularioProducto from '../components/FormularioProducto';
import type { Categoria, NuevoProducto, Producto } from '../types/Producto';

interface PaginaFormularioProductoProps {
  productos: Producto[];
  categorias: Categoria[];
  cargando: boolean;
  onCrear: (datos: NuevoProducto) => Promise<void>;
  onActualizar: (id: number, datos: NuevoProducto) => Promise<void>;
}

export default function PaginaFormularioProducto({ productos, categorias, cargando, onCrear, onActualizar }: PaginaFormularioProductoProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const esEdicion = id !== undefined;
  const producto = productos.find((p) => p.id === Number(id));

  if (esEdicion && cargando) {
    return <div className="container py-5 text-center">Cargando...</div>;
  }

  if (esEdicion && !producto) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">No existe un producto con id {id}.</div>
        <Link to="/admin" className="btn btn-outline-market">← Volver al panel</Link>
      </div>
    );
  }

  async function manejarGuardar(datos: NuevoProducto) {
    if (esEdicion) await onActualizar(Number(id), datos);
    else await onCrear(datos);
    navigate('/admin');
  }

  let inicial: NuevoProducto | undefined;
  if (producto) {
    const { id: _id, ...resto } = producto;
    inicial = resto;
  }

  return (
    <div className="container py-4" style={{ maxWidth: '820px' }}>
      <h2 className="mb-4">{esEdicion ? `Editar producto #${id}` : 'Nuevo producto'}</h2>
      <FormularioProducto
        categorias={categorias}
        key={id ?? 'nuevo'}
        inicial={inicial}
        textoBoton={esEdicion ? 'Guardar cambios' : 'Crear producto'}
        onGuardar={manejarGuardar}
        onCancelar={() => navigate('/admin')}
      />
    </div>
  );
}
