import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import PaginaDetalle from './PaginaDetalle';
import { CORREA, PERRO, PRODUCTOS } from '../test/datos';

// La página lee el :id de la URL, por eso se monta dentro de <Routes> con la ruta real
function renderizar(url: string, onAgregar = jasmine.createSpy('onAgregar'), cargando = false) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/producto/:id" element={<PaginaDetalle productos={PRODUCTOS} cargando={cargando} onAgregar={onAgregar} />} />
      </Routes>
    </MemoryRouter>,
  );
  return onAgregar;
}

describe('PaginaDetalle', () => {
  it('muestra el producto que corresponde al id de la URL (useParams)', () => {
    renderizar('/producto/1');
    expect(screen.getByRole('heading', { name: PERRO.nombre })).toBeTruthy();
    expect(screen.getByText(PERRO.descripcion)).toBeTruthy();
  });

  it('agrega la cantidad elegida y muestra un mensaje de confirmación', () => {
    const onAgregar = renderizar('/producto/1');
    fireEvent.change(screen.getByLabelText('Cantidad:'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
    expect(onAgregar).toHaveBeenCalledOnceWith(PERRO, 3);
    expect(screen.getByText(/Agregaste 3 unidad\(es\)/)).toBeTruthy();
  });

  it('la cantidad no puede superar el stock ni ser menor a 1', () => {
    renderizar('/producto/1'); // stock 10
    const input = screen.getByLabelText('Cantidad:') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '50' } });
    expect(input.value).toBe('10');
    fireEvent.change(input, { target: { value: '0' } });
    expect(input.value).toBe('1');
  });

  it('un producto sin stock no muestra el botón para agregar', () => {
    renderizar(`/producto/${CORREA.id}`);
    expect(screen.getByText('Sin stock')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).toBeNull();
  });

  it('avisa si el id de la URL no existe', () => {
    renderizar('/producto/999');
    expect(screen.getByText('No existe un producto con id 999.')).toBeTruthy();
  });

  it('muestra "Cargando..." mientras los productos no llegan', () => {
    renderizar('/producto/1', jasmine.createSpy(), true);
    expect(screen.getByText('Cargando...')).toBeTruthy();
  });
});
