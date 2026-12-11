import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaAdmin from './PaginaAdmin';
import { ORDEN, PERRO, PRODUCTOS, simularApi } from '../test/datos';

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
    expect(screen.getAllByRole('row').length).toBe(4);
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

  it('si el backend rechaza la eliminación (409), muestra su mensaje', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    onEliminar.and.rejectWith(new Error('Este producto tiene ventas registradas; deja su stock en 0 en vez de eliminarlo'));
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    expect(await screen.findByText(/tiene ventas registradas/)).toBeTruthy();
  });

  it('la pestaña Ventas carga las órdenes desde la API (estado de pestaña con useState)', async () => {
    simularApi({ 'GET /api/ordenes': [ORDEN] });
    fireEvent.click(screen.getByRole('tab', { name: 'Ventas' }));
    expect(screen.getByRole('tab', { name: 'Ventas' }).getAttribute('aria-selected')).toBe('true');
    expect(await screen.findByText('Cliente Demo')).toBeTruthy();
    expect(screen.queryByRole('link', { name: '+ Nuevo producto' })).toBeNull();
  });
});
