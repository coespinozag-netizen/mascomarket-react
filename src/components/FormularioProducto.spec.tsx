import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import FormularioProducto from './FormularioProducto';
import type { NuevoProducto } from '../types/Producto';
import { CATEGORIAS } from '../test/datos';

const INICIAL: NuevoProducto = {
  nombre: 'Snacks Dentales', categoria: 'perros', precio: 5990, stock: 40,
  imagen: '/img/productos/snacks-dentales.svg', descripcion: 'Premios para limpiar los dientes.',
};

function escribir(etiqueta: string, valor: string) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

describe('FormularioProducto', () => {
  let onGuardar: jasmine.Spy;
  let onCancelar: jasmine.Spy;

  function renderizar(inicial?: NuevoProducto, texto = 'Crear producto') {
    render(<FormularioProducto categorias={CATEGORIAS} inicial={inicial} textoBoton={texto} onGuardar={onGuardar} onCancelar={onCancelar} />);
  }

  beforeEach(() => {
    onGuardar = jasmine.createSpy('onGuardar').and.resolveTo();
    onCancelar = jasmine.createSpy('onCancelar');
  });

  it('las opciones del select de categorías vienen de la prop "categorias" (API)', () => {
    renderizar();
    const opciones = Array.from((screen.getByLabelText('Categoría') as HTMLSelectElement).options).map((o) => o.value);
    expect(opciones).toEqual(['', 'perros', 'gatos', 'accesorios']);
  });

  it('con el formulario vacío muestra errores y NO llama a onGuardar', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeTruthy();
    expect(screen.getByText('Selecciona una categoría')).toBeTruthy();
    expect(screen.getByLabelText('Nombre del producto').classList.contains('is-invalid')).toBeTrue();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('al editar se llena con los datos iniciales y ofrece sugerencias de imágenes (datalist)', () => {
    renderizar(INICIAL, 'Guardar cambios');
    expect((screen.getByLabelText('Nombre del producto') as HTMLInputElement).value).toBe('Snacks Dentales');
    expect(screen.getByLabelText('URL de la imagen').getAttribute('list')).toBe('imagenes');
    expect(document.querySelectorAll('#imagenes option').length).toBe(12);
  });

  it('con datos válidos llama a onGuardar con precio y stock como números', async () => {
    renderizar();
    escribir('Nombre del producto', '  Cama para Gato  ');
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'gatos' } });
    escribir('Precio ($)', '19990');
    escribir('Stock', '8');
    escribir('URL de la imagen', '/img/productos/cama-perro.svg');
    escribir('Descripción', 'Cama acolchada y lavable.');
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

    await waitFor(() => expect(onGuardar).toHaveBeenCalledTimes(1));
    expect(onGuardar).toHaveBeenCalledWith({
      nombre: 'Cama para Gato', categoria: 'gatos', precio: 19990, stock: 8,
      imagen: '/img/productos/cama-perro.svg', descripcion: 'Cama acolchada y lavable.',
    });
  });

  it('si el backend rechaza el guardado, muestra su mensaje (ej. nombre duplicado)', async () => {
    onGuardar.and.rejectWith(new Error('Ya existe un producto llamado Snacks Dentales'));
    renderizar(INICIAL, 'Guardar cambios');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Ya existe un producto llamado Snacks Dentales')).toBeTruthy();
  });

  it('el botón Cancelar llama a onCancelar', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancelar).toHaveBeenCalled();
  });
});
