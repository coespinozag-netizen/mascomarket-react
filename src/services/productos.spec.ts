import { actualizarProducto, crearProducto, eliminarProducto, obtenerProducto, obtenerProductos } from './productos';
import { PERRO, PRODUCTOS, respuestaFalsa } from '../test/datos';

// MOCK: en estas pruebas NO se llama a la API real.
// spyOn reemplaza window.fetch por un "espía" que devuelve respuestas falsas
// y además registra cómo fue llamado (URL, método, cuerpo).
describe('services/productos (con mock de fetch)', () => {
  let fetchEspia: jasmine.Spy;

  beforeEach(() => {
    fetchEspia = spyOn(window, 'fetch');
  });

  it('obtenerProductos hace GET a /api/productos y devuelve la lista', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(PRODUCTOS));
    const resultado = await obtenerProductos();
    expect(fetchEspia).toHaveBeenCalledOnceWith('/api/productos');
    expect(resultado.length).toBe(3);
  });

  it('obtenerProducto pide un producto por id', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(PERRO));
    const resultado = await obtenerProducto(1);
    expect(fetchEspia).toHaveBeenCalledWith('/api/productos/1');
    expect(resultado.nombre).toBe(PERRO.nombre);
  });

  it('crearProducto hace POST con el producto en formato JSON', async () => {
    const { id: _id, ...nuevo } = PERRO;
    fetchEspia.and.resolveTo(respuestaFalsa({ ...nuevo, id: 7 }, 201));
    const creado = await crearProducto(nuevo);
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/productos');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body).nombre).toBe(PERRO.nombre);
    expect(creado.id).toBe(7);
  });

  it('actualizarProducto hace PUT a /api/productos/:id', async () => {
    const { id: _id, ...datos } = PERRO;
    fetchEspia.and.resolveTo(respuestaFalsa(PERRO));
    await actualizarProducto(1, datos);
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/productos/1');
    expect(opciones.method).toBe('PUT');
  });

  it('eliminarProducto hace DELETE y lanza error si la API responde 404', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({}, 200));
    await eliminarProducto(1);
    expect(fetchEspia.calls.mostRecent().args[1].method).toBe('DELETE');

    fetchEspia.and.resolveTo(respuestaFalsa({}, 404));
    await expectAsync(eliminarProducto(99)).toBeRejectedWithError('Error 404 al eliminar el producto');
  });

  it('cualquier respuesta con error se transforma en una excepción', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({}, 500));
    await expectAsync(obtenerProductos()).toBeRejectedWithError('Error 500 al obtener productos');
    await expectAsync(obtenerProducto(1)).toBeRejected();
    const { id: _id, ...datos } = PERRO;
    await expectAsync(crearProducto(datos)).toBeRejected();
    await expectAsync(actualizarProducto(1, datos)).toBeRejected();
  });
});
