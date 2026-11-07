import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import FormularioProducto from './FormularioProducto';
import type { NuevoProducto } from '../types/Producto';

const INICIAL: NuevoProducto = {
  nombre: 'Snacks Dentales', categoria: 'perros', precio: 5990, stock: 40,
  imagen: 'https://ejemplo.cl/snack.jpg', descripcion: 'Premios para limpiar los dientes.',
};

// Cambia el valor de un campo como si el usuario escribiera
function escribir(etiqueta: string, valor: string) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

describe('FormularioProducto', () => {
  let onGuardar: jasmine.Spy;
  let onCancelar: jasmine.Spy;

  beforeEach(() => {
    onGuardar = jasmine.createSpy('onGuardar').and.resolveTo();
    onCancelar = jasmine.createSpy('onCancelar');
  });

  it('con el formulario vacío muestra errores y NO llama a onGuardar', () => {
    render(<FormularioProducto textoBoton="Crear producto" onGuardar={onGuardar} onCancelar={onCancelar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeTruthy();
    expect(screen.getByText('El precio debe ser mayor a 0')).toBeTruthy();
    expect(screen.getByLabelText('Nombre del producto').classList.contains('is-invalid')).toBeTrue();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('al editar, se llena con los datos iniciales (prop "inicial")', () => {
    render(<FormularioProducto inicial={INICIAL} textoBoton="Guardar cambios" onGuardar={onGuardar} onCancelar={onCancelar} />);
    expect((screen.getByLabelText('Nombre del producto') as HTMLInputElement).value).toBe('Snacks Dentales');
    expect((screen.getByLabelText('Precio ($)') as HTMLInputElement).value).toBe('5990');
  });

  it('con datos válidos llama a onGuardar con precio y stock como números', async () => {
    render(<FormularioProducto textoBoton="Crear producto" onGuardar={onGuardar} onCancelar={onCancelar} />);
    escribir('Nombre del producto', '  Cama para Perro  ');
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'gatos' } });
    escribir('Precio ($)', '19990');
    escribir('Stock', '8');
    escribir('URL de la imagen', '/img/cama.jpg');
    escribir('Descripción', 'Cama acolchada y lavable.');
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

    await waitFor(() => expect(onGuardar).toHaveBeenCalledTimes(1));
    expect(onGuardar).toHaveBeenCalledWith({
      nombre: 'Cama para Perro', categoria: 'gatos', precio: 19990, stock: 8,
      imagen: '/img/cama.jpg', descripcion: 'Cama acolchada y lavable.',
    });
  });

  it('si onGuardar falla, muestra un mensaje de error del servidor', async () => {
    onGuardar.and.rejectWith(new Error('falló'));
    render(<FormularioProducto inicial={INICIAL} textoBoton="Guardar cambios" onGuardar={onGuardar} onCancelar={onCancelar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText(/No se pudo guardar el producto/)).toBeTruthy();
  });

  it('el botón Cancelar llama a onCancelar', () => {
    render(<FormularioProducto textoBoton="Crear producto" onGuardar={onGuardar} onCancelar={onCancelar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancelar).toHaveBeenCalled();
  });
});
