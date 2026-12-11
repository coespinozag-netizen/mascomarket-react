import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import PaginaLogin from './PaginaLogin';
import { CLIENTE, EMPLEADO, simularApi } from '../test/datos';

describe('PaginaLogin', () => {
  let onIngresar: jasmine.Spy;

  function renderizar() {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<PaginaLogin onIngresar={onIngresar} />} />
          <Route path="/admin" element={<p>Página admin</p>} />
          <Route path="/productos" element={<p>Página productos</p>} />
        </Routes>
      </MemoryRouter>,
    );
  }

  const escribir = (selector: string, valor: string) =>
    fireEvent.change(document.querySelector(selector) as HTMLInputElement, { target: { value: valor } });

  beforeEach(() => {
    localStorage.clear();
    onIngresar = jasmine.createSpy('onIngresar');
  });

  it('valida los campos antes de llamar a la API y usa autocompletar', () => {
    const fetchEspia = simularApi({});
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByText('El correo es obligatorio')).toBeTruthy();
    expect(screen.getByText('La contraseña es obligatoria')).toBeTruthy();
    expect(fetchEspia).not.toHaveBeenCalled();
    expect(document.querySelector('#login-password')?.getAttribute('autocomplete')).toBe('current-password');
  });

  it('muestra el mensaje del backend con credenciales inválidas (401)', async () => {
    simularApi({ 'POST /api/auth/login': [401, { status: 401, message: 'Credenciales inválidas' }] });
    renderizar();
    escribir('#login-email', 'empleado@mascomarket.cl');
    escribir('#login-password', 'mala');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Credenciales inválidas')).toBeTruthy();
    expect(onIngresar).not.toHaveBeenCalled();
  });

  it('un EMPLEADO con datos correctos entra, se guarda su token y va a /admin', async () => {
    simularApi({ 'POST /api/auth/login': { token: 'jwt-empleado', usuario: EMPLEADO } });
    renderizar();
    escribir('#login-email', 'empleado@mascomarket.cl');
    escribir('#login-password', 'Empleado123');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Página admin')).toBeTruthy();
    expect(onIngresar).toHaveBeenCalledWith(EMPLEADO);
    expect(localStorage.getItem('mascomarket-token')).toBe('jwt-empleado');
  });

  it('el registro exige contraseña segura y confirmación igual', () => {
    simularApi({});
    renderizar();
    escribir('#reg-password', 'abc');
    escribir('#reg-confirmacion', 'xyz');
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(screen.getByText('Usa entre 8 y 72 caracteres, con letras y números')).toBeTruthy();
    expect(screen.getByText('Las contraseñas no coinciden')).toBeTruthy();
  });

  it('el registro crea un CLIENTE que va a /productos', async () => {
    const fetchEspia = simularApi({ 'POST /api/auth/register': [201, { token: 'jwt-cliente', usuario: CLIENTE }] });
    renderizar();
    escribir('#reg-nombre', 'Cliente Demo');
    escribir('#reg-email', 'cliente@mascomarket.cl');
    escribir('#reg-password', 'Cliente123');
    escribir('#reg-confirmacion', 'Cliente123');
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(await screen.findByText('Página productos')).toBeTruthy();
    expect(onIngresar).toHaveBeenCalledWith(CLIENTE);
    expect(JSON.parse(fetchEspia.calls.mostRecent().args[1].body).rol).toBeUndefined();
  });

  it('muestra el error 409 si el correo ya está registrado', async () => {
    simularApi({ 'POST /api/auth/register': [409, { status: 409, message: 'El email ya está registrado' }] });
    renderizar();
    escribir('#reg-nombre', 'Otra Persona');
    escribir('#reg-email', 'cliente@mascomarket.cl');
    escribir('#reg-password', 'Cliente123');
    escribir('#reg-confirmacion', 'Cliente123');
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(await screen.findByText('El email ya está registrado')).toBeTruthy();
  });
});
