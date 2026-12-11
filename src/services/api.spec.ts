import { ErrorApi, guardarToken, obtenerToken, peticion } from './api';
import { respuestaFalsa } from '../test/datos';

describe('services/api (cliente HTTP con JWT)', () => {
  let fetchEspia: jasmine.Spy;

  beforeEach(() => {
    localStorage.clear();
    fetchEspia = spyOn(window, 'fetch');
  });

  it('guarda, lee y borra el token en localStorage', () => {
    guardarToken('abc.def.ghi');
    expect(obtenerToken()).toBe('abc.def.ghi');
    guardarToken(null);
    expect(obtenerToken()).toBeNull();
  });

  it('agrega "Authorization: Bearer <token>" cuando hay sesión', async () => {
    guardarToken('mi-token');
    fetchEspia.and.resolveTo(respuestaFalsa({ ok: true }));
    await peticion('/auth/me');
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/auth/me');
    expect((opciones.headers as Headers).get('Authorization')).toBe('Bearer mi-token');
  });

  it('no envía Authorization sin sesión y agrega Content-Type cuando hay cuerpo', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({}));
    await peticion('/auth/login', { method: 'POST', body: '{}' });
    const headers = fetchEspia.calls.mostRecent().args[1].headers as Headers;
    expect(headers.has('Authorization')).toBeFalse();
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('convierte el error del backend en ErrorApi con su mensaje, código y errores por campo', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({ status: 400, message: 'Datos inválidos', errors: { precio: 'debe ser mayor o igual a 1' } }, 400));
    try {
      await peticion('/productos', { method: 'POST', body: '{}' });
      fail('debía lanzar un error');
    } catch (e) {
      expect(e instanceof ErrorApi).toBeTrue();
      expect((e as ErrorApi).status).toBe(400);
      expect((e as ErrorApi).message).toBe('Datos inválidos');
      expect((e as ErrorApi).errores.precio).toContain('mayor');
    }
  });

  it('usa un mensaje genérico si la respuesta de error no trae JSON', async () => {
    fetchEspia.and.resolveTo(new Response('Bad Gateway', { status: 502 }));
    await expectAsync(peticion('/productos')).toBeRejectedWithError('Error 502');
  });

  it('informa cuando el servidor no responde (backend apagado)', async () => {
    fetchEspia.and.rejectWith(new TypeError('Failed to fetch'));
    await expectAsync(peticion('/productos')).toBeRejectedWithError('No se pudo conectar con el servidor');
  });

  it('devuelve undefined en respuestas 204 (DELETE sin cuerpo)', async () => {
    fetchEspia.and.resolveTo(new Response(null, { status: 204 }));
    expect(await peticion('/productos/1', { method: 'DELETE' })).toBeUndefined();
  });
});
