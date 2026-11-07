import { agregarAlCarrito, calcularTotal, cambiarCantidad, contarUnidades, quitarDelCarrito } from './carrito';
import { CARRITO, CORREA, GATO, PERRO } from '../test/datos';
import type { ItemCarrito } from '../types/Carrito';

describe('utils/carrito', () => {
  it('agrega un producto nuevo con cantidad 1 por defecto', () => {
    const resultado = agregarAlCarrito([], PERRO);
    expect(resultado.length).toBe(1);
    expect(resultado[0].cantidad).toBe(1);
  });

  it('si el producto ya está, suma la cantidad sin duplicar la línea', () => {
    const resultado = agregarAlCarrito([{ producto: PERRO, cantidad: 2 }], PERRO, 3);
    expect(resultado.length).toBe(1);
    expect(resultado[0].cantidad).toBe(5);
  });

  it('nunca supera el stock disponible', () => {
    const resultado = agregarAlCarrito([{ producto: GATO, cantidad: 2 }], GATO, 10); // stock 3
    expect(resultado[0].cantidad).toBe(3);
  });

  it('no agrega productos sin stock', () => {
    expect(agregarAlCarrito([], CORREA)).toEqual([]);
  });

  it('no modifica el arreglo original (inmutabilidad)', () => {
    const original: ItemCarrito[] = [{ producto: PERRO, cantidad: 1 }];
    const copia = JSON.parse(JSON.stringify(original));
    agregarAlCarrito(original, GATO);
    expect(original).toEqual(copia);
  });

  it('cambiarCantidad actualiza la cantidad y quita la línea si llega a 0', () => {
    expect(cambiarCantidad(CARRITO, PERRO.id, 4)[0].cantidad).toBe(4);
    expect(cambiarCantidad(CARRITO, PERRO.id, 0).length).toBe(1);
  });

  it('quitarDelCarrito elimina solo el producto indicado', () => {
    const resultado = quitarDelCarrito(CARRITO, PERRO.id);
    expect(resultado.map((i) => i.producto.id)).toEqual([GATO.id]);
  });

  it('calcularTotal y contarUnidades suman correctamente', () => {
    // 2 x 42.990 + 1 x 9.990 = 95.970
    expect(calcularTotal(CARRITO)).toBe(95970);
    expect(contarUnidades(CARRITO)).toBe(3);
    expect(calcularTotal([])).toBe(0);
  });
});
