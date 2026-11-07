import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';
import { PRODUCTOS, respuestaFalsa } from './test/datos';

// Prueba de integración: la app completa con la API simulada (mock de fetch)
describe('App (integración)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('carga los productos de la API y al agregar uno sube el contador del carrito', async () => {
    spyOn(window, 'fetch').and.resolveTo(respuestaFalsa(PRODUCTOS));
    render(
      <MemoryRouter initialEntries={['/productos']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Alimento Perro 15 kg')).toBeTruthy();
    expect(screen.getByTestId('contador-carrito').textContent).toBe('0');

    fireEvent.click(screen.getAllByRole('button', { name: 'Agregar al carrito' })[0]);
    expect(screen.getByTestId('contador-carrito').textContent).toBe('1');
    expect(screen.getByText(/se agregó al carrito/)).toBeTruthy();
    // El carrito queda guardado en localStorage
    expect(localStorage.getItem('mascomarket-carrito')).toContain('Alimento Perro 15 kg');
  });

  it('muestra un mensaje de error si la API no responde', async () => {
    spyOn(window, 'fetch').and.rejectWith(new TypeError('Failed to fetch'));
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/No se pudieron cargar los productos/)).toBeTruthy();
  });

  it('una URL inexistente muestra la página 404', async () => {
    spyOn(window, 'fetch').and.resolveTo(respuestaFalsa([]));
    render(
      <MemoryRouter initialEntries={['/cualquier-cosa']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText('404')).toBeTruthy();
  });
});
