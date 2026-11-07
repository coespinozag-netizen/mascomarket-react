import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaCarrito from './PaginaCarrito';
import { CARRITO, GATO, PERRO } from '../test/datos';

describe('PaginaCarrito', () => {
  let onCambiarCantidad: jasmine.Spy;
  let onQuitar: jasmine.Spy;
  let onVaciar: jasmine.Spy;

  function renderizar(items = CARRITO) {
    onCambiarCantidad = jasmine.createSpy('onCambiarCantidad');
    onQuitar = jasmine.createSpy('onQuitar');
    onVaciar = jasmine.createSpy('onVaciar');
    render(
      <MemoryRouter>
        <PaginaCarrito items={items} onCambiarCantidad={onCambiarCantidad} onQuitar={onQuitar} onVaciar={onVaciar} />
      </MemoryRouter>,
    );
  }

  it('muestra un mensaje cuando el carrito está vacío', () => {
    renderizar([]);
    expect(screen.getByText(/Tu carrito está vacío/)).toBeTruthy();
  });

  it('muestra cada producto con su cantidad y el total', () => {
    renderizar();
    expect(screen.getByTestId(`cantidad-${PERRO.id}`).textContent).toBe('2');
    expect(screen.getByTestId('total-carrito').textContent).toBe('$95.970');
  });

  it('los botones + y − avisan al padre con la nueva cantidad', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: `Sumar ${PERRO.nombre}` }));
    expect(onCambiarCantidad).toHaveBeenCalledWith(PERRO.id, 3);
    fireEvent.click(screen.getByRole('button', { name: `Restar ${PERRO.nombre}` }));
    expect(onCambiarCantidad).toHaveBeenCalledWith(PERRO.id, 1);
  });

  it('el botón + se deshabilita al llegar al stock', () => {
    renderizar([{ producto: GATO, cantidad: 3 }]); // stock 3
    expect((screen.getByRole('button', { name: `Sumar ${GATO.nombre}` }) as HTMLButtonElement).disabled).toBeTrue();
  });

  it('quitar y vaciar llaman a sus funciones', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: `Quitar ${GATO.nombre}` }));
    expect(onQuitar).toHaveBeenCalledWith(GATO.id);
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }));
    expect(onVaciar).toHaveBeenCalled();
  });
});
