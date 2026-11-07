export type Categoria = 'perros' | 'gatos' | 'accesorios';

export const CATEGORIAS: Categoria[] = ['perros', 'gatos', 'accesorios'];

export interface Producto {
  id: number;
  nombre: string;
  categoria: Categoria;
  precio: number;
  stock: number;
  imagen: string;
  descripcion: string;
}

export type NuevoProducto = Omit<Producto, 'id'>;