import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Navbar from './Navbar';
import type { UsuarioSesion } from '../types/Usuario';

const EMPLEADO: UsuarioSesion = { id: 1, nombre: 'Empleado Demo', email: 'empleado@mascomarket.cl', rol: 'empleado' };
const CLIENTE: UsuarioSesion = { id: 2, nombre: 'Cliente Demo', email: 'cliente@mascomarket.cl', rol: 'cliente' };

function renderizar(usuario: UsuarioSesion | null, cantidad = 0, onCerrarSesion = jasmine.createSpy('onCerrarSesion')) {
  render(
    <MemoryRouter initialEntries={['/productos']}>
      <Navbar cantidadCarrito={cantidad} usuario={usuario} onCerrarSesion={onCerrarSesion} />
    </MemoryRouter>,
  );
  return onCerrarSesion;
}

describe('Navbar', () => {
  it('muestra la cantidad del carrito recibida por props', () => {
    renderizar(null, 5);
    expect(screen.getByTestId('contador-carrito').textContent).toBe('5');
  });

  it('sin sesión muestra "Ingresar / Registro" y oculta "Panel Admin"', () => {
    renderizar(null);
    expect(screen.getByText('Ingresar / Registro')).toBeTruthy();
    expect(screen.queryByText('Panel Admin')).toBeNull();
  });

  it('un cliente ve su nombre pero NO el panel de administración', () => {
    renderizar(CLIENTE);
    expect(screen.getByText('Hola, Cliente Demo')).toBeTruthy();
    expect(screen.queryByText('Panel Admin')).toBeNull();
  });

  it('un empleado ve "Panel Admin" y puede cerrar sesión', () => {
    const onCerrarSesion = renderizar(EMPLEADO);
    expect(screen.getByText('Panel Admin')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(onCerrarSesion).toHaveBeenCalledTimes(1);
  });

  it('el botón hamburguesa abre y cierra el menú (estado useState)', () => {
    renderizar(null);
    const menu = screen.getByTestId('menu');
    const boton = screen.getByRole('button', { name: 'Abrir menú' });
    expect(menu.classList.contains('show')).toBeFalse();
    fireEvent.click(boton);
    expect(menu.classList.contains('show')).toBeTrue();
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(boton);
    expect(menu.classList.contains('show')).toBeFalse();
  });

  it('marca como activo el enlace de la página actual (NavLink)', () => {
    renderizar(null);
    expect(screen.getByRole('link', { name: 'Productos' }).classList.contains('active')).toBeTrue();
    expect(screen.getByRole('link', { name: 'Inicio' }).classList.contains('active')).toBeFalse();
  });
});
