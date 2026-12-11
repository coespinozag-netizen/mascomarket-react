import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaCheckout from './PaginaCheckout';
import { CARRITO, CLIENTE, ORDEN } from '../test/datos';

function renderizar(onFinalizarCompra: jasmine.Spy, items = CARRITO) {
  render(
    <MemoryRouter>
      <PaginaCheckout items={items} usuario={CLIENTE} onFinalizarCompra={onFinalizarCompra} />
    </MemoryRouter>,
  );
}

function completar(campo: string, valor: string) {
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });
}

function completarTodo() {
  completar('Dirección', 'Av. Pajaritos 1234');
  completar('Comuna', 'Maipú');
  completar('Teléfono', '+56 9 1234 5678');
}

describe('PaginaCheckout', () => {
  it('muestra con qué cuenta se compra y usa autocompletar y sugerencias de comunas', () => {
    renderizar(jasmine.createSpy());
    expect(screen.getByText('Cliente Demo')).toBeTruthy();
    expect(screen.getByLabelText('Dirección').getAttribute('autocomplete')).toBe('street-address');
    expect(screen.getByLabelText('Teléfono').getAttribute('autocomplete')).toBe('tel');
    expect(document.querySelectorAll('#lista-comunas option').length).toBeGreaterThan(30);
  });

  it('no permite confirmar con datos de despacho inválidos', () => {
    const onFinalizar = jasmine.createSpy().and.resolveTo(ORDEN);
    renderizar(onFinalizar);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
    expect(screen.getByText('Ingresa una dirección válida (calle y número)')).toBeTruthy();
    expect(screen.getByText('Formato: +56 9 1234 5678')).toBeTruthy();
    expect(onFinalizar).not.toHaveBeenCalled();
  });

  it('con datos válidos envía el despacho y muestra la orden que guardó el backend', async () => {
    const onFinalizar = jasmine.createSpy().and.resolveTo(ORDEN);
    renderizar(onFinalizar);
    completarTodo();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
    await waitFor(() => expect(onFinalizar).toHaveBeenCalledOnceWith({ direccion: 'Av. Pajaritos 1234', comuna: 'Maipú', telefono: '+56 9 1234 5678' }));
    expect(await screen.findByText(/Gracias por tu compra/)).toBeTruthy();
    expect(screen.getByText(/Orden N° 7: pagaste \$95\.970/)).toBeTruthy();
  });

  it('muestra el mensaje del backend si la compra falla (ej. sin stock)', async () => {
    renderizar(jasmine.createSpy().and.rejectWith(new Error('Stock insuficiente para Arena Sanitaria 10 kg (quedan 0)')));
    completarTodo();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
    expect(await screen.findByText('Stock insuficiente para Arena Sanitaria 10 kg (quedan 0)')).toBeTruthy();
  });

  it('avisa si no hay productos para pagar', () => {
    renderizar(jasmine.createSpy(), []);
    expect(screen.getByText('No hay productos para pagar')).toBeTruthy();
  });
});
