import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ProductCard from './ProductCard';
import { CORREA, PERRO } from '../test/datos';

// ProductCard usa <Link>, por eso se envuelve en MemoryRouter (un router "de mentira" para pruebas)
function renderizar(producto = PERRO, onAgregar = jasmine.createSpy('onAgregar')) {
  render(
    <MemoryRouter>
      <ProductCard producto={producto} onAgregar={onAgregar} />
    </MemoryRouter>,
  );
  return onAgregar;
}

describe('ProductCard', () => {
  it('muestra nombre, categoría y precio formateado (props → DOM)', () => {
    renderizar();
    expect(screen.getByText('Alimento Perro 15 kg')).toBeTruthy();
    expect(screen.getByText('Perros')).toBeTruthy();
    expect(screen.getByText('$42.990')).toBeTruthy();
    expect(screen.getByRole('img').getAttribute('alt')).toBe('Alimento Perro 15 kg');
  });

  it('al hacer clic en "Agregar al carrito" llama a onAgregar con el producto (mock)', () => {
    const onAgregar = renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
    expect(onAgregar).toHaveBeenCalledOnceWith(PERRO);
  });

  it('sin stock: muestra "Agotado", deshabilita el botón y no llama a onAgregar', () => {
    const onAgregar = renderizar(CORREA);
    const boton = screen.getByRole('button', { name: 'Agotado' }) as HTMLButtonElement;
    expect(boton.disabled).toBeTrue();
    expect(screen.getByText('Sin stock')).toBeTruthy();
    fireEvent.click(boton);
    expect(onAgregar).not.toHaveBeenCalled();
  });

  it('el enlace "Ver detalle" apunta a /producto/:id', () => {
    renderizar();
    expect(screen.getByRole('link', { name: 'Ver detalle' }).getAttribute('href')).toBe('/producto/1');
  });
});
