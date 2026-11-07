import { capitalizar, formatearPrecio } from './formato';

// describe agrupa pruebas relacionadas; it define UNA prueba; expect comprueba el resultado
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
