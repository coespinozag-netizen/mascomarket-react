import { render, screen } from '@testing-library/react';
import VentasAdmin from './VentasAdmin';
import { ORDEN, simularApi } from '../test/datos';

describe('VentasAdmin (ventas del panel)', () => {
  beforeEach(() => localStorage.setItem('mascomarket-token', 'jwt-empleado'));
  afterEach(() => localStorage.clear());

  it('lista las órdenes de la API y suma el total vendido', async () => {
    simularApi({ 'GET /api/ordenes': [ORDEN, { ...ORDEN, id: 8, total: 10000 }] });
    render(<VentasAdmin />);
    expect(await screen.findByText(/2/, { selector: 'strong' })).toBeTruthy();
    expect(screen.getByText('$105.970')).toBeTruthy();
    expect(screen.getAllByRole('row').length).toBe(3);
  });

  it('muestra el error del backend (ej. 403 sin permisos)', async () => {
    simularApi({ 'GET /api/ordenes': [403, { status: 403, message: 'No tienes permisos' }] });
    render(<VentasAdmin />);
    expect(await screen.findByText('No tienes permisos')).toBeTruthy();
  });

  it('avisa cuando no hay ventas', async () => {
    simularApi({ 'GET /api/ordenes': [] });
    render(<VentasAdmin />);
    expect(await screen.findByText('Todavía no hay ventas.')).toBeTruthy();
  });
});
