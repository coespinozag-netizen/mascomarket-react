import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import PaginaLogin from './PaginaLogin';
import { respuestaFalsa } from '../test/datos';

const EMPLEADO = { id: 1, nombre: 'Empleado Demo', email: 'empleado@mascomarket.cl', password: 'admin', rol: 'empleado' };

describe('PaginaLogin', () => {
  let onIngresar: jasmine.Spy;
  let fetchEspia: jasmine.Spy;

  beforeEach(() => {
    onIngresar = jasmine.createSpy('onIngresar');
    fetchEspia = spyOn(window, 'fetch');   // MOCK de la API
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<PaginaLogin onIngresar={onIngresar} />} />
          <Route path="/admin" element={<p>Página admin</p>} />
          <Route path="/productos" element={<p>Página productos</p>} />
        </Routes>
      </MemoryRouter>,
    );
  });

  function escribir(etiqueta: string, valor: string) {
    fireEvent.change(screen.getAllByLabelText(etiqueta)[0], { target: { value: valor } });
  }

  it('valida los campos antes de llamar a la API', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByText('El correo es obligatorio')).toBeTruthy();
    expect(screen.getByText('La contraseña es obligatoria')).toBeTruthy();
    expect(fetchEspia).not.toHaveBeenCalled();
  });

  it('muestra un error con contraseña incorrecta', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa([EMPLEADO]));
    escribir('Correo electrónico', 'empleado@mascomarket.cl');
    fireEvent.change(screen.getByLabelText('Contraseña', { selector: '#login-password' }), { target: { value: 'mala' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Correo o contraseña incorrectos')).toBeTruthy();
    expect(onIngresar).not.toHaveBeenCalled();
  });

  it('un empleado con datos correctos entra y es redirigido a /admin', async () => {
    fetchEspia.and.resolveTo(respuestaFalsa([EMPLEADO]));
    escribir('Correo electrónico', 'empleado@mascomarket.cl');
    fireEvent.change(screen.getByLabelText('Contraseña', { selector: '#login-password' }), { target: { value: 'admin' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Página admin')).toBeTruthy();
    expect(onIngresar).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: 'Empleado Demo', rol: 'empleado' }));
  });

  it('el registro valida y crea un cliente que va a /productos', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(screen.getByText('La contraseña debe tener al menos 6 caracteres')).toBeTruthy();

    fetchEspia.and.returnValues(
      Promise.resolve(respuestaFalsa([])),
      Promise.resolve(respuestaFalsa({ id: 3, nombre: 'Ana Pérez', email: 'ana@correo.cl', password: '123456', rol: 'cliente' }, 201)),
    );
    fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Ana Pérez' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico', { selector: '#reg-email' }), { target: { value: 'ana@correo.cl' } });
    fireEvent.change(screen.getByLabelText('Contraseña', { selector: '#reg-password' }), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
    expect(await screen.findByText('Página productos')).toBeTruthy();
    expect(onIngresar).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: 'Ana Pérez', rol: 'cliente' }));
  });
});
