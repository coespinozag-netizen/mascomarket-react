import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaCheckout from './PaginaCheckout';
import { CARRITO } from '../test/datos';

function renderizar(onFinalizarCompra: jasmine.Spy, items = CARRITO) {
  render(
    <MemoryRouter>
      <PaginaCheckout items={items} usuario={{ id: 2, nombre: 'Cliente Demo', email: 'cliente@mascomarket.cl', rol: 'cliente' }} onFinalizarCompra={onFinalizarCompra} />
    </MemoryRouter>,
  );
}

function completar(campo: string, valor: string) {
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });
}

describe('PaginaCheckout', () => {
  it('completa nombre y correo con los datos del usuario conectado', () => {
    renderizar(jasmine.createSpy());
    expect((screen.getByLabelText('Nombre completo') as HTMLInputElement).value).toBe('Cliente Demo');
  });

  it('no permite confirmar con datos de despacho inválidos', () => {
    const onFinalizar = jasmine.createSpy().and.resolveTo();
    renderizar(onFinalizar);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
    expect(screen.getByText('Ingresa una dirección válida')).toBeTruthy();
    expect(screen.getByText('Formato: +56 9 1234 5678')).toBeTruthy();
    expect(onFinalizar).not.toHaveBeenCalled();
  });

  it('con datos válidos finaliza la compra y muestra el total pagado', async () => {
    const onFinalizar = jasmine.createSpy().and.resolveTo();
    renderizar(onFinalizar);
    completar('Dirección', 'Av. Pajaritos 1234');
    completar('Comuna', 'Maipú');
    completar('Teléfono', '+56 9 1234 5678');
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
    await waitFor(() => expect(onFinalizar).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Gracias por tu compra/)).toBeTruthy();
    expect(screen.getByText(/Pagaste \$95\.970/)).toBeTruthy();
  });

  it('muestra un error si la compra falla en el servidor', async () => {
    renderizar(jasmine.createSpy().and.rejectWith(new Error('500')));
    completar('Dirección', 'Av. Pajaritos 1234');
    completar('Comuna', 'Maipú');
    completar('Teléfono', '+56 9 1234 5678');
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
    expect(await screen.findByText(/No se pudo procesar la compra/)).toBeTruthy();
  });

  it('avisa si no hay productos para pagar', () => {
    renderizar(jasmine.createSpy(), []);
    expect(screen.getByText('No hay productos para pagar')).toBeTruthy();
  });
});
