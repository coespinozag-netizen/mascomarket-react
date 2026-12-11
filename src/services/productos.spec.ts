import { actualizarProducto, crearProducto, eliminarProducto, obtenerCategorias, obtenerProducto, obtenerProductos } from './productos';
import { CATEGORIAS, PERRO, PRODUCTOS, respuestaFalsa } from '../test/datos';

describe('services/productos (con mock de fetch)', () => {
  let fetchEspia: jasmine.Spy;
  const { id: _id, ...NUEVO } = PERRO;

  beforeEach(() => {
    localStorage.clear();
    fetchEspia = spyOn(window, 'fetch');
  });

  it('obtenerProductos hace GET a /api/productos y devuelve la lista', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(PRODUCTOS));
    const resultado = await obtenerProductos();
    expect(fetchEspia.calls.mostRecent().args[0]).toBe('/api/productos');
    expect(resultado.length).toBe(3);
  });

  it('obtenerProducto pide un producto por id', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(PERRO));
    const resultado = await obtenerProducto(1);
    expect(fetchEspia.calls.mostRecent().args[0]).toBe('/api/productos/1');
    expect(resultado.nombre).toBe(PERRO.nombre);
  });

  it('crearProducto hace POST con el producto en formato JSON', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({ ...NUEVO, id: 13 }, 201));
    const creado = await crearProducto(NUEVO);
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/productos');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body).nombre).toBe(PERRO.nombre);
    expect(creado.id).toBe(13);
  });

  it('actualizarProducto hace PUT a /api/productos/:id', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(PERRO));
    await actualizarProducto(1, NUEVO);
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/productos/1');
    expect(opciones.method).toBe('PUT');
  });

  it('eliminarProducto hace DELETE y propaga el mensaje 409 del backend', async () => {
    fetchEspia.and.resolveTo(new Response(null, { status: 204 }));
    await eliminarProducto(1);
    expect(fetchEspia.calls.mostRecent().args[1].method).toBe('DELETE');

    fetchEspia.and.resolveTo(respuestaFalsa({ status: 409, message: 'Este producto tiene ventas registradas' }, 409));
    await expectAsync(eliminarProducto(1)).toBeRejectedWithError('Este producto tiene ventas registradas');
  });

  it('obtenerCategorias hace GET a /api/categorias', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(CATEGORIAS));
    const categorias = await obtenerCategorias();
    expect(fetchEspia.calls.mostRecent().args[0]).toBe('/api/categorias');
    expect(categorias.map((c) => c.nombre)).toEqual(['perros', 'gatos', 'accesorios']);
  });
});
