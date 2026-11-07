import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaAdmin from './PaginaAdmin';
import { PERRO, PRODUCTOS } from '../test/datos';

describe('PaginaAdmin', () => {
  let onEliminar: jasmine.Spy;

  beforeEach(() => {
    onEliminar = jasmine.createSpy('onEliminar').and.resolveTo();
    render(
      <MemoryRouter>
        <PaginaAdmin productos={PRODUCTOS} onEliminar={onEliminar} />
      </MemoryRouter>,
    );
  });

  it('lista todos los productos en la tabla con su enlace de edición', () => {
    expect(screen.getAllByRole('row').length).toBe(4); // encabezado + 3 productos
    expect(screen.getAllByRole('link', { name: 'Editar' })[0].getAttribute('href')).toBe('/admin/editar/1');
  });

  it('si el usuario CANCELA la confirmación, no elimina (mock de window.confirm)', () => {
    spyOn(window, 'confirm').and.returnValue(false);
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    expect(onEliminar).not.toHaveBeenCalled();
  });

  it('si el usuario CONFIRMA, elimina y muestra un mensaje', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    expect(onEliminar).toHaveBeenCalledOnceWith(PERRO.id);
    expect(await screen.findByText(`Se eliminó "${PERRO.nombre}"`)).toBeTruthy();
  });
});
