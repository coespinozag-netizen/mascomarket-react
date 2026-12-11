export interface DatosDespacho {
  direccion: string;
  comuna: string;
  telefono: string;
}

export interface NuevaOrden extends DatosDespacho {
  items: { productoId: number; cantidad: number }[];
}

export interface ItemOrden {
  productoId: number;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

export interface Orden extends DatosDespacho {
  id: number;
  cliente: string;
  email: string;
  total: number;
  fecha: string;
  items: ItemOrden[];
}
