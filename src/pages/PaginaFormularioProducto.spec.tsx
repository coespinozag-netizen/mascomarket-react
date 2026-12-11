import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import PaginaFormularioProducto from './PaginaFormularioProducto';
import { CATEGORIAS, PERRO, PRODUCTOS } from '../test/datos';

describe('PaginaFormularioProducto', () => {
  let onCrear: jasmine.Spy;
  let onActualizar: jasmine.Spy;

  function renderizar(url: string, cargando = false) {
    onCrear = jasmine.createSpy('onCrear').and.resolveTo();
    onActualizar = jasmine.createSpy('onActualizar').and.resolveTo();
    const pagina = <PaginaFormularioProducto productos={PRODUCTOS} categorias={CATEGORIAS} cargando={cargando} onCrear={onCrear} onActualizar={onActualizar} />;
    render(
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/admin" element={<p>Listado admin</p>} />
          <Route path="/admin/nuevo" element={pagina} />
          <Route path="/admin/editar/:id" element={pagina} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('en /admin/nuevo muestra el formulario vacío para crear', () => {
    renderizar('/admin/nuevo');
    expect(screen.getByRole('heading', { name: 'Nuevo producto' })).toBeTruthy();
    expect((screen.getByLabelText('Nombre del producto') as HTMLInputElement).value).toBe('');
  });

  it('en /admin/editar/:id carga los datos del producto y al guardar llama a onActualizar', async () => {
    renderizar('/admin/editar/1');
    expect((screen.getByLabelText('Nombre del producto') as HTMLInputElement).value).toBe(PERRO.nombre);
    fireEvent.change(screen.getByLabelText('Precio ($)'), { target: { value: '39990' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Listado admin')).toBeTruthy();
    expect(onActualizar).toHaveBeenCalledWith(1, jasmine.objectContaining({ precio: 39990 }));
    expect(onCrear).not.toHaveBeenCalled();
  });

  it('al crear un producto válido llama a onCrear y vuelve al listado', async () => {
    renderizar('/admin/nuevo');
    const escribir = (campo: string, valor: string) => fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });
    escribir('Nombre del producto', 'Cama para Perro');
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'perros' } });
    escribir('Precio ($)', '19990');
    escribir('Stock', '8');
    escribir('URL de la imagen', '/img/productos/cama-perro.svg');
    escribir('Descripción', 'Cama acolchada y lavable.');
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(await screen.findByText('Listado admin')).toBeTruthy();
    expect(onCrear).toHaveBeenCalledTimes(1);
  });

  it('Cancelar vuelve al listado sin guardar', () => {
    renderizar('/admin/nuevo');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByText('Listado admin')).toBeTruthy();
    expect(onCrear).not.toHaveBeenCalled();
  });

  it('avisa si se intenta editar un id que no existe', () => {
    renderizar('/admin/editar/999');
    expect(screen.getByText('No existe un producto con id 999.')).toBeTruthy();
  });

  it('muestra "Cargando..." al editar mientras llegan los productos', () => {
    renderizar('/admin/editar/1', true);
    expect(screen.getByText('Cargando...')).toBeTruthy();
  });
});
