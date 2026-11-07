import { esEmailValido, validarDespacho, validarLogin, validarProducto, validarRegistro } from './validaciones';
import type { NuevoProducto } from '../types/Producto';

const PRODUCTO_OK: NuevoProducto = {
  nombre: 'Cama para perro', categoria: 'perros', precio: 19990, stock: 5,
  imagen: 'https://ejemplo.cl/cama.jpg', descripcion: 'Cama acolchada lavable.',
};

describe('utils/validaciones', () => {
  it('esEmailValido acepta correos válidos y rechaza inválidos', () => {
    expect(esEmailValido('cliente@mascomarket.cl')).toBeTrue();
    expect(esEmailValido('hola@')).toBeFalse();
    expect(esEmailValido('sin-arroba.cl')).toBeFalse();
  });

  it('validarProducto no devuelve errores con datos correctos', () => {
    expect(validarProducto(PRODUCTO_OK)).toEqual({});
  });

  it('validarProducto detecta cada campo inválido', () => {
    const errores = validarProducto({
      nombre: '', categoria: 'peces' as never, precio: 0, stock: -1, imagen: 'foto.jpg', descripcion: 'corta',
    });
    expect(Object.keys(errores).sort()).toEqual(['categoria', 'descripcion', 'imagen', 'nombre', 'precio', 'stock']);
    expect(errores.nombre).toBe('El nombre es obligatorio');
  });

  it('validarProducto exige nombre de 3+ caracteres, stock entero e imagen', () => {
    const errores = validarProducto({ ...PRODUCTO_OK, nombre: 'ab', stock: 1.5, imagen: '' });
    expect(errores.nombre).toContain('al menos 3');
    expect(errores.stock).toBeDefined();
    expect(errores.imagen).toBe('La URL de la imagen es obligatoria');
  });

  it('validarLogin exige correo con formato válido y contraseña', () => {
    expect(validarLogin('', '')).toEqual({
      email: 'El correo es obligatorio',
      password: 'La contraseña es obligatoria',
    });
    expect(validarLogin('hola@', '123').email).toBe('El correo no tiene un formato válido');
    expect(validarLogin('cliente@mascomarket.cl', '123')).toEqual({});
  });

  it('validarRegistro exige nombre, correo y contraseña de 6+ caracteres', () => {
    const errores = validarRegistro('Al', 'malo', '123');
    expect(Object.keys(errores).length).toBe(3);
    expect(validarRegistro('Ana', '', '123456').email).toBe('El correo es obligatorio');
    expect(validarRegistro('Ana Pérez', 'ana@correo.cl', '123456')).toEqual({});
  });

  it('validarDespacho valida el teléfono chileno', () => {
    const datos = { nombre: 'Ana Pérez', email: 'ana@correo.cl', direccion: 'Av. Siempre Viva 123', comuna: 'Maipú', telefono: '+56 9 1234 5678' };
    expect(validarDespacho(datos)).toEqual({});
    expect(validarDespacho({ ...datos, telefono: '1234' }).telefono).toBe('Formato: +56 9 1234 5678');
    expect(Object.keys(validarDespacho({ nombre: '', email: '', direccion: '', comuna: '', telefono: '' })).length).toBe(5);
  });
});
