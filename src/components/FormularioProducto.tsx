import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { CATEGORIAS } from '../types/Producto';
import type { NuevoProducto } from '../types/Producto';
import { capitalizar } from '../utils/formato';
import { validarProducto } from '../utils/validaciones';
import type { Errores } from '../utils/validaciones';

export const PRODUCTO_VACIO: NuevoProducto = {
  nombre: '',
  categoria: 'perros',
  precio: 0,
  stock: 0,
  imagen: '',
  descripcion: '',
};

interface FormularioProductoProps {
  inicial?: NuevoProducto;
  textoBoton: string;
  onGuardar: (datos: NuevoProducto) => Promise<void>;
  onCancelar: () => void;
}

export default function FormularioProducto({ inicial = PRODUCTO_VACIO, textoBoton, onGuardar, onCancelar }: FormularioProductoProps) {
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
    if (Object.keys(nuevosErrores).length > 0) return;   // no se envía si hay errores

    try {
      setGuardando(true);
      setErrorServidor('');
      await onGuardar({ ...datos, nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim() });
    } catch {
      setErrorServidor('No se pudo guardar el producto. ¿Está corriendo "npm run api"?');
    } finally {
      setGuardando(false);
    }
  }

  const clase = (campo: string, base = 'form-control') => `${base} ${errores[campo] ? 'is-invalid' : ''}`;

  return (
    <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm">
      {errorServidor && <div className="alert alert-danger">{errorServidor}</div>}

      <div className="row g-3">
        <div className="col-12 col-md-8">
          <label htmlFor="nombre" className="form-label">Nombre del producto</label>
          <input id="nombre" name="nombre" className={clase('nombre')} value={datos.nombre} onChange={manejarCambio} />
          <div className="invalid-feedback">{errores.nombre}</div>
        </div>
        <div className="col-12 col-md-4">
          <label htmlFor="categoria" className="form-label">Categoría</label>
          <select id="categoria" name="categoria" className={clase('categoria', 'form-select')} value={datos.categoria} onChange={manejarCambio}>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>{capitalizar(c)}</option>
            ))}
          </select>
          <div className="invalid-feedback">{errores.categoria}</div>
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="precio" className="form-label">Precio ($)</label>
          <input id="precio" name="precio" type="number" min={0} className={clase('precio')} value={datos.precio} onChange={manejarCambio} />
          <div className="invalid-feedback">{errores.precio}</div>
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="stock" className="form-label">Stock</label>
          <input id="stock" name="stock" type="number" min={0} className={clase('stock')} value={datos.stock} onChange={manejarCambio} />
          <div className="invalid-feedback">{errores.stock}</div>
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="imagen" className="form-label">URL de la imagen</label>
          <input id="imagen" name="imagen" className={clase('imagen')} placeholder="https://... o /img/..." value={datos.imagen} onChange={manejarCambio} />
          <div className="invalid-feedback">{errores.imagen}</div>
        </div>
        <div className="col-12">
          <label htmlFor="descripcion" className="form-label">Descripción</label>
          <textarea id="descripcion" name="descripcion" rows={3} className={clase('descripcion')} value={datos.descripcion} onChange={manejarCambio} />
          <div className="invalid-feedback">{errores.descripcion}</div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mt-4">
        <button type="submit" className="btn btn-masco" disabled={guardando}>
          {guardando ? 'Guardando...' : textoBoton}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}