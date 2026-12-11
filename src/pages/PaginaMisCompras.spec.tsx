import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaMisCompras from './PaginaMisCompras';
import { ORDEN, simularApi } from '../test/datos';

function renderizar() {
  render(
    <MemoryRouter>
      <PaginaMisCompras />
    </MemoryRouter>,
  );
}

describe('PaginaMisCompras', () => {
  beforeEach(() => localStorage.setItem('mascomarket-token', 'jwt-cliente'));
  afterEach(() => localStorage.clear());

  it('muestra cada orden con sus productos, despacho y total', async () => {
    const fetchEspia = simularApi({ 'GET /api/ordenes/mias': [ORDEN] });
    renderizar();
    expect(await screen.findByText('Orden N° 7')).toBeTruthy();
    expect(screen.getByText(/2 × Alimento Perro 15 kg/)).toBeTruthy();
    expect(screen.getByText(/Av. Pajaritos 1234, Maipú/)).toBeTruthy();
    expect(screen.getByText('Total: $95.970')).toBeTruthy();

    expect((fetchEspia.calls.mostRecent().args[1].headers as Headers).get('Authorization')).toBe('Bearer jwt-cliente');
  });

  it('invita a comprar cuando aún no hay compras', async () => {
    simularApi({ 'GET /api/ordenes/mias': [] });
    renderizar();
    expect(await screen.findByText('Todavía no tienes compras.')).toBeTruthy();
  });

  it('muestra el error si la sesión venció (401)', async () => {
    simularApi({ 'GET /api/ordenes/mias': [401, { status: 401, message: 'No autenticado' }] });
    renderizar();
    expect(await screen.findByText('No autenticado')).toBeTruthy();
  });
});
