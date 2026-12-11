import { crearOrden, obtenerMisOrdenes, obtenerTodasLasOrdenes } from './ordenes';
import { ORDEN, respuestaFalsa } from '../test/datos';

describe('services/ordenes (con mock de fetch)', () => {
  let fetchEspia: jasmine.Spy;

  beforeEach(() => {
    localStorage.setItem('mascomarket-token', 'jwt-cliente');
    fetchEspia = spyOn(window, 'fetch');
  });

  afterEach(() => localStorage.clear());

  it('crearOrden envía solo productos, cantidades y despacho (el total lo calcula el servidor)', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa(ORDEN, 201));
    const orden = await crearOrden({
      items: [{ productoId: 1, cantidad: 2 }], direccion: 'Av. Pajaritos 1234', comuna: 'Maipú', telefono: '+56 9 1234 5678',
    });
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    const cuerpo = JSON.parse(opciones.body);
    expect(url).toBe('/api/ordenes');
    expect(opciones.method).toBe('POST');
    expect(cuerpo.total).toBeUndefined();
    expect(cuerpo.items).toEqual([{ productoId: 1, cantidad: 2 }]);
    expect(orden.total).toBe(95970);
  });

  it('propaga el error 409 de stock insuficiente', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({ status: 409, message: 'Stock insuficiente para Rascador (quedan 1)' }, 409));
    await expectAsync(crearOrden({ items: [{ productoId: 7, cantidad: 5 }], direccion: 'Calle 123', comuna: 'Maipú', telefono: '+56912345678' }))
      .toBeRejectedWithError('Stock insuficiente para Rascador (quedan 1)');
  });

  it('obtenerMisOrdenes y obtenerTodasLasOrdenes usan sus rutas', async () => {
    fetchEspia.and.callFake(async () => respuestaFalsa([ORDEN]));
    expect((await obtenerMisOrdenes()).length).toBe(1);
    expect(fetchEspia.calls.mostRecent().args[0]).toBe('/api/ordenes/mias');
    await obtenerTodasLasOrdenes();
    expect(fetchEspia.calls.mostRecent().args[0]).toBe('/api/ordenes');
  });
});
