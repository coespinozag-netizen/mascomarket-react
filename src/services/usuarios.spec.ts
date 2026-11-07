import { iniciarSesion, registrarUsuario } from './usuarios';
import { respuestaFalsa } from '../test/datos';

const EMPLEADO = { id: 1, nombre: 'Empleado Demo', email: 'empleado@mascomarket.cl', password: 'admin', rol: 'empleado' };

describe('services/usuarios (con mock de fetch)', () => {
  let fetchEspia: jasmine.Spy;

  beforeEach(() => {
    fetchEspia = spyOn(window, 'fetch');
  });

  it('iniciarSesion devuelve el usuario SIN contraseña cuando los datos coinciden', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa([EMPLEADO]));
    const usuario = await iniciarSesion('empleado@mascomarket.cl', 'admin');
    expect(fetchEspia).toHaveBeenCalledWith('/api/usuarios?email=empleado%40mascomarket.cl');
    expect(usuario?.nombre).toBe('Empleado Demo');
    expect(usuario && 'password' in usuario).toBeFalse();
  });

  it('iniciarSesion devuelve null con contraseña incorrecta o correo inexistente', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa([EMPLEADO]));
    expect(await iniciarSesion('empleado@mascomarket.cl', 'otra')).toBeNull();
    fetchEspia.and.resolveTo(respuestaFalsa([]));
    expect(await iniciarSesion('nadie@correo.cl', '123')).toBeNull();
  });

  it('registrarUsuario rechaza un correo que ya existe', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa([EMPLEADO]));
    await expectAsync(
      registrarUsuario({ nombre: 'Otro', email: EMPLEADO.email, password: '123456', rol: 'cliente' }),
    ).toBeRejectedWithError('Ya existe una cuenta con ese correo');
  });

  it('registrarUsuario crea la cuenta con POST si el correo es nuevo', async () => {
    // Primera llamada: busca el correo (no existe). Segunda: crea el usuario.
    fetchEspia.and.returnValues(
      Promise.resolve(respuestaFalsa([])),
      Promise.resolve(respuestaFalsa({ id: 3, nombre: 'Ana', email: 'ana@correo.cl', password: '123456', rol: 'cliente' }, 201)),
    );
    const usuario = await registrarUsuario({ nombre: 'Ana', email: 'ana@correo.cl', password: '123456', rol: 'cliente' });
    expect(fetchEspia).toHaveBeenCalledTimes(2);
    expect(fetchEspia.calls.argsFor(1)[1].method).toBe('POST');
    expect(usuario.id).toBe(3);
  });

  it('lanza error si el servidor falla', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa({}, 500));
    await expectAsync(iniciarSesion('a@b.cl', '1')).toBeRejectedWithError('Error 500 al iniciar sesión');
    await expectAsync(registrarUsuario({ nombre: 'Ana', email: 'a@b.cl', password: '123456', rol: 'cliente' })).toBeRejected();
  });
});
