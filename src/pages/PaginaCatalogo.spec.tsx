import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaCatalogo from './PaginaCatalogo';
import { PRODUCTOS } from '../test/datos';

function renderizar(url = '/productos', cargando = false) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <PaginaCatalogo productos={PRODUCTOS} cargando={cargando} onAgregar={jasmine.createSpy()} />
    </MemoryRouter>,
  );
}

describe('PaginaCatalogo', () => {
  it('muestra todos los productos al inicio', () => {
    renderizar();
    expect(screen.getByTestId('resultado').textContent).toContain('3 producto(s)');
  });

  it('filtra por categoría al hacer clic en un botón', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Gatos' }));
    expect(screen.getByTestId('resultado').textContent).toContain('1 producto(s)');
    expect(screen.getByText('Arena Sanitaria 10 kg')).toBeTruthy();
    expect(screen.queryByText('Alimento Perro 15 kg')).toBeNull();
  });

  it('el buscador filtra por nombre sin importar mayúsculas', () => {
    renderizar();
    fireEvent.change(screen.getByLabelText('Buscar productos'), { target: { value: 'CORREA' } });
    expect(screen.getByText('Correa Retráctil')).toBeTruthy();
    expect(screen.getByTestId('resultado').textContent).toContain('1 producto(s)');
  });

  it('lee la categoría desde la URL (?categoria=perros)', () => {
    renderizar('/productos?categoria=perros');
    expect(screen.getByText('Alimento Perro 15 kg')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Perros' }).classList.contains('btn-masco')).toBeTrue();
  });

  it('muestra un aviso cuando ningún producto coincide', () => {
    renderizar();
    fireEvent.change(screen.getByLabelText('Buscar productos'), { target: { value: 'xyz' } });
    expect(screen.getByText('No encontramos productos con esos filtros.')).toBeTruthy();
  });

  it('muestra "Cargando productos..." mientras cargando es true', () => {
    renderizar('/productos', true);
    expect(screen.getByText('Cargando productos...')).toBeTruthy();
  });
});
