import { cerrarSesion, iniciarSesion, obtenerUsuarioActual, registrarUsuario } from './auth';
import { obtenerToken } from './api';
import { CLIENTE, EMPLEADO, respuestaFalsa } from '../test/datos';

describe('services/auth (login, registro y sesión con JWT)', () => {
  let fetchEspia: jasmine.Spy;

  beforeEach(() => {
    localStorage.clear();
    fetchEspia = spyOn(window, 'fetch');
  });

  it('iniciarSesion envía las credenciales, guarda el token y devuelve el usuario', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({ token: 'jwt-empleado', usuario: EMPLEADO }));
    const usuario = await iniciarSesion('empleado@mascomarket.cl', 'Empleado123');
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/auth/login');
    expect(JSON.parse(opciones.body)).toEqual({ email: 'empleado@mascomarket.cl', password: 'Empleado123' });
    expect(usuario.rol).toBe('EMPLEADO');
    expect(obtenerToken()).toBe('jwt-empleado');
  });

  it('con credenciales inválidas lanza el mensaje del backend y no guarda token', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({ status: 401, message: 'Credenciales inválidas' }, 401));
    await expectAsync(iniciarSesion('empleado@mascomarket.cl', 'mala')).toBeRejectedWithError('Credenciales inválidas');
    expect(obtenerToken()).toBeNull();
  });

  it('registrarUsuario NO envía rol (siempre se crea como CLIENTE)', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({ token: 'jwt-cliente', usuario: CLIENTE }, 201));
    const usuario = await registrarUsuario('Cliente Demo', 'cliente@mascomarket.cl', 'Cliente123');
    const cuerpo = JSON.parse(fetchEspia.calls.mostRecent().args[1].body);
    expect(cuerpo).toEqual({ nombre: 'Cliente Demo', email: 'cliente@mascomarket.cl', password: 'Cliente123' });
    expect(usuario.rol).toBe('CLIENTE');
  });

  it('obtenerUsuarioActual consulta /api/auth/me con el token guardado y cerrarSesion lo borra', async () => {
    localStorage.setItem('mascomarket-token', 'jwt-guardado');
    fetchEspia.and.resolveTo(respuestaFalsa(CLIENTE));
    const usuario = await obtenerUsuarioActual();
    const [url, opciones] = fetchEspia.calls.mostRecent().args;
    expect(url).toBe('/api/auth/me');
    expect((opciones.headers as Headers).get('Authorization')).toBe('Bearer jwt-guardado');
    expect(usuario.nombre).toBe('Cliente Demo');
    cerrarSesion();
    expect(obtenerToken()).toBeNull();
  });
});
