import { capitalizar, formatearFecha, formatearPrecio } from './formato';

describe('utils/formato', () => {
  it('formatearPrecio agrega $ y separador de miles chileno', () => {
    expect(formatearPrecio(42990)).toBe('$42.990');
    expect(formatearPrecio(1500000)).toBe('$1.500.000');
  });

  it('formatearPrecio redondea los decimales', () => {
    expect(formatearPrecio(990.6)).toBe('$991');
  });

  it('capitalizar pone la primera letra en mayúscula y tolera texto vacío', () => {
    expect(capitalizar('perros')).toBe('Perros');
    expect(capitalizar('')).toBe('');
  });
});

describe('utils/formato: fechas', () => {
  it('formatearFecha muestra la fecha en hora de Chile y tolera fechas inválidas', () => {
    const texto = formatearFecha('2026-12-11T14:20:00Z');
    expect(texto).toContain('11');
    expect(texto).toContain('2026');
    expect(texto).toContain('11:20');
    expect(formatearFecha('no-es-fecha')).toBe('');
  });
});
