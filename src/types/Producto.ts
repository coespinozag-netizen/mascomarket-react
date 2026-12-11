export interface Categoria {
  id: number;
  nombre: string;
  icono: string;
}

export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  imagen: string;
  descripcion: string;
}

export type NuevoProducto = Omit<Producto, 'id'>;
