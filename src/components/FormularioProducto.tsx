import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { Categoria, NuevoProducto } from '../types/Producto';
import { capitalizar } from '../utils/formato';
import { validarProducto } from '../utils/validaciones';
import type { Errores } from '../utils/validaciones';

export const IMAGENES_SUGERIDAS = [
  'alimento-perro', 'snacks-dentales', 'cama-perro', 'juguete-cuerda', 'alimento-gato', 'arena-sanitaria',
  'rascador', 'juguete-raton', 'correa-retractil', 'collar-ajustable', 'comedero-doble', 'transportadora',
].map((nombre) => `/img/productos/${nombre}.svg`);

export const PRODUCTO_VACIO: NuevoProducto = {
  nombre: '',
  categoria: '',
  precio: 0,
  stock: 0,
  imagen: '',
  descripcion: '',
};

interface FormularioProductoProps {
  categorias: Categoria[];
  inicial?: NuevoProducto;
  textoBoton: string;
  onGuardar: (datos: NuevoProducto) => Promise<void>;
  onCancelar: () => void;
}

export default function FormularioProducto({ categorias, inicial = PRODUCTO_VACIO, textoBoton, onGuardar, onCancelar }: FormularioProductoProps) {
  const [datos, setDatos] = useState<NuevoProducto>(inicial);
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');

  function manejarCambio(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    const esNumero = name === 'precio' || name === 'stock';
    setDatos({ ...datos, [name]: esNumero ? Number(value) : value });
  }

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    const nuevosErrores = validarProducto(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    try {
      setGuardando(true);
      setErrorServidor('');
      await onGuardar({ ...datos, nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim(), imagen: datos.imagen.trim() });
    } catch (error) {
      setErrorServidor(error instanceof Error ? error.message : 'No se pudo guardar el producto');
    } finally {
      setGuardando(false);
    }
  }

  const clase = (campo: string, base = 'form-control') => `${base} ${errores[campo] ? 'is-invalid' : ''}`;

  return (
    <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm" autoComplete="off">
      {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}

      <div className="row g-3">
        <div className="col-12 col-md-8">
          <label htmlFor="nombre" className="form-label">Nombre del producto</label>
          <input id="nombre" name="nombre" className={clase('nombre')} value={datos.nombre} onChange={manejarCambio}
            required minLength={3} maxLength={100} aria-describedby="error-nombre" />
          <div id="error-nombre" className="invalid-feedback">{errores.nombre}</div>
        </div>
        <div className="col-12 col-md-4">
          <label htmlFor="categoria" className="form-label">Categoría</label>
          <select id="categoria" name="categoria" className={clase('categoria', 'form-select')} value={datos.categoria} onChange={manejarCambio} required>
            <option value="">Selecciona...</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.nombre}>{c.icono} {capitalizar(c.nombre)}</option>
            ))}
          </select>
          <div className="invalid-feedback">{errores.categoria}</div>
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="precio" className="form-label">Precio ($)</label>
          <input id="precio" name="precio" type="number" min={1} step={1} inputMode="numeric" className={clase('precio')}
            value={datos.precio} onChange={manejarCambio} required />
          <div className="invalid-feedback">{errores.precio}</div>
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="stock" className="form-label">Stock</label>
          <input id="stock" name="stock" type="number" min={0} step={1} inputMode="numeric" className={clase('stock')}
            value={datos.stock} onChange={manejarCambio} required />
          <div className="invalid-feedback">{errores.stock}</div>
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="imagen" className="form-label">URL de la imagen</label>

          <input id="imagen" name="imagen" className={clase('imagen')} placeholder="https://... o /img/productos/..."
            list="imagenes" value={datos.imagen} onChange={manejarCambio} required />
          <datalist id="imagenes">
            {IMAGENES_SUGERIDAS.map((ruta) => <option key={ruta} value={ruta} />)}
          </datalist>
          <div className="form-text">Escribe <code>/img</code> para ver las imágenes disponibles.</div>
          <div className="invalid-feedback">{errores.imagen}</div>
        </div>
        <div className="col-12">
          <label htmlFor="descripcion" className="form-label">Descripción</label>
          <textarea id="descripcion" name="descripcion" rows={3} className={clase('descripcion')} value={datos.descripcion}
            onChange={manejarCambio} required minLength={10} maxLength={500} />
          <div className="form-text">{datos.descripcion.length}/500 caracteres</div>
          <div className="invalid-feedback">{errores.descripcion}</div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mt-4">
        <button type="submit" className="btn btn-masco" disabled={guardando}>
          {guardando ? 'Guardando...' : textoBoton}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  );
}
