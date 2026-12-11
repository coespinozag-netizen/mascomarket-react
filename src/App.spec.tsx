import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';
import { CATEGORIAS, CLIENTE, EMPLEADO, PRODUCTOS, simularApi } from './test/datos';

function renderizar(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
}

const API_BASE = { 'GET /api/productos': PRODUCTOS, 'GET /api/categorias': CATEGORIAS };

describe('App (integración con la API simulada)', () => {
  beforeEach(() => localStorage.clear());

  it('carga productos y categorías de la API y al agregar uno sube el contador del carrito', async () => {
    simularApi(API_BASE);
    renderizar('/productos');
    expect(await screen.findByText('Alimento Perro 15 kg')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Gatos' })).toBeTruthy();
    expect(screen.getByTestId('contador-carrito').textContent).toBe('0');

    fireEvent.click(screen.getAllByRole('button', { name: 'Agregar al carrito' })[0]);
    expect(screen.getByTestId('contador-carrito').textContent).toBe('1');
    expect(localStorage.getItem('mascomarket-carrito')).toContain('Alimento Perro 15 kg');
  });

  it('muestra un mensaje de error si el backend no responde', async () => {
    spyOn(window, 'fetch').and.rejectWith(new TypeError('Failed to fetch'));
    renderizar('/');
    expect(await screen.findByText(/No se pudieron cargar los productos/)).toBeTruthy();
  });

  it('mantiene la sesión al recargar: con un token guardado consulta /api/auth/me', async () => {
    localStorage.setItem('mascomarket-token', 'jwt-empleado');
    simularApi({ ...API_BASE, 'GET /api/auth/me': EMPLEADO });
    renderizar('/admin');
    expect(await screen.findByText('Panel de administración')).toBeTruthy();
    expect(screen.getByText('Hola, Empleado Demo')).toBeTruthy();
  });

  it('si el token venció (401) lo borra y el panel queda bloqueado', async () => {
    localStorage.setItem('mascomarket-token', 'jwt-vencido');
    simularApi({ ...API_BASE, 'GET /api/auth/me': [401, { status: 401, message: 'No autenticado' }] });
    renderizar('/admin');
    expect(await screen.findByText(/solo para empleados/)).toBeTruthy();
    expect(localStorage.getItem('mascomarket-token')).toBeNull();
  });

  it('un CLIENTE no puede entrar al panel y el checkout pide sesión a un visitante', async () => {
    localStorage.setItem('mascomarket-token', 'jwt-cliente');
    simularApi({ ...API_BASE, 'GET /api/auth/me': CLIENTE });
    renderizar('/admin');
    expect(await screen.findByText(/solo para empleados/)).toBeTruthy();
  });

  it('el checkout pide iniciar sesión a un visitante', async () => {
    simularApi(API_BASE);
    renderizar('/checkout');
    expect(await screen.findByText(/debes iniciar sesión/)).toBeTruthy();
  });

  it('cerrar sesión borra el token y vuelve a mostrar "Ingresar / Registro"', async () => {
    localStorage.setItem('mascomarket-token', 'jwt-cliente');
    simularApi({ ...API_BASE, 'GET /api/auth/me': CLIENTE });
    renderizar('/');
    fireEvent.click(await screen.findByRole('button', { name: 'Cerrar sesión' }));
    expect(screen.getByText('Ingresar / Registro')).toBeTruthy();
    expect(localStorage.getItem('mascomarket-token')).toBeNull();
  });

  it('una URL inexistente muestra la página 404', async () => {
    simularApi(API_BASE);
    renderizar('/cualquier-cosa');
    expect(await screen.findByText('404')).toBeTruthy();
  });
});
