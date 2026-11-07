export function formatearPrecio(valor: number): string {
  return '$' + Math.round(valor).toLocaleString('es-CL');
}

export function capitalizar(texto: string): string {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}