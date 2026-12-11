import { esEmailValido, esPasswordSegura, validarDespacho, validarLogin, validarProducto, validarRegistro } from './validaciones';
import type { NuevoProducto } from '../types/Producto';

const PRODUCTO_OK: NuevoProducto = {
  nombre: 'Cama para perro', categoria: 'perros', precio: 19990, stock: 5,
  imagen: '/img/productos/cama-perro.svg', descripcion: 'Cama acolchada lavable.',
};

describe('utils/validaciones', () => {
  it('esEmailValido acepta correos válidos y rechaza inválidos', () => {
    expect(esEmailValido('cliente@mascomarket.cl')).toBeTrue();
    expect(esEmailValido('hola@')).toBeFalse();
    expect(esEmailValido('sin-arroba.cl')).toBeFalse();
  });

  it('esPasswordSegura exige 8+ caracteres con letras y números', () => {
    expect(esPasswordSegura('Gatito123')).toBeTrue();
    expect(esPasswordSegura('corta1')).toBeFalse();
    expect(esPasswordSegura('solamenteletras')).toBeFalse();
    expect(esPasswordSegura('12345678')).toBeFalse();
  });

  it('validarProducto no devuelve errores con datos correctos (ruta /img o URL https)', () => {
    expect(validarProducto(PRODUCTO_OK)).toEqual({});
    expect(validarProducto({ ...PRODUCTO_OK, imagen: 'https://ejemplo.cl/cama.jpg' })).toEqual({});
  });

  it('validarProducto detecta cada campo inválido', () => {
    const errores = validarProducto({ nombre: '', categoria: '', precio: 0, stock: -1, imagen: 'foto.jpg', descripcion: 'corta' });
    expect(Object.keys(errores).sort()).toEqual(['categoria', 'descripcion', 'imagen', 'nombre', 'precio', 'stock']);
    expect(errores.nombre).toBe('El nombre es obligatorio');
  });

  it('validarProducto rechaza http:// (sin cifrar), nombres cortos y stock con decimales', () => {
    const errores = validarProducto({ ...PRODUCTO_OK, nombre: 'ab', stock: 1.5, imagen: 'http://ejemplo.cl/a.jpg' });
    expect(errores.nombre).toContain('al menos 3');
    expect(errores.stock).toBeDefined();
    expect(errores.imagen).toContain('https');
    expect(validarProducto({ ...PRODUCTO_OK, imagen: '' }).imagen).toBe('La URL de la imagen es obligatoria');
  });

  it('validarLogin exige correo con formato válido y contraseña', () => {
    expect(validarLogin('', '')).toEqual({ email: 'El correo es obligatorio', password: 'La contraseña es obligatoria' });
    expect(validarLogin('hola@', '123').email).toBe('El correo no tiene un formato válido');
    expect(validarLogin('cliente@mascomarket.cl', 'Cliente123')).toEqual({});
  });

  it('validarRegistro valida nombre, correo, contraseña segura y confirmación', () => {
    expect(Object.keys(validarRegistro('Al', 'malo', '123', '999')).length).toBe(4);
    expect(validarRegistro('Ana', '', 'Gatito123', 'Gatito123').email).toBe('El correo es obligatorio');
    expect(validarRegistro('Ana Pérez', 'ana@correo.cl', 'Gatito123', 'Gatito124').confirmacion).toBe('Las contraseñas no coinciden');
    expect(validarRegistro('Ana Pérez', 'ana@correo.cl', 'Gatito123', 'Gatito123')).toEqual({});
  });

  it('validarDespacho valida dirección, comuna y teléfono chileno', () => {
    const datos = { direccion: 'Av. Siempre Viva 123', comuna: 'Maipú', telefono: '+56 9 1234 5678' };
    expect(validarDespacho(datos)).toEqual({});
    expect(validarDespacho({ ...datos, telefono: '1234' }).telefono).toBe('Formato: +56 9 1234 5678');
    expect(Object.keys(validarDespacho({ direccion: '', comuna: '', telefono: '' })).length).toBe(3);
  });
});
