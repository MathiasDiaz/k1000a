import type { ProductoPublico } from '@/lib/tipos';

export const formatearPrecioARS = (precio: number) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(precio || 0);

export const normalizar = (t: string) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Si hay una oferta válida (mayor a 0 y menor al precio de venta), ese es el precio que se cobra. */
export const precioFinal = (p: Pick<ProductoPublico, 'precio_venta' | 'precio_oferta'>) =>
  p.precio_oferta && p.precio_oferta > 0 && p.precio_oferta < p.precio_venta ? p.precio_oferta : p.precio_venta;

/** Recorta a `max` caracteres sin cortar palabras a la mitad. */
export const resumir = (texto: string, max = 155) => {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max - 1);
  return corte.slice(0, Math.max(corte.lastIndexOf(' '), 80)).trimEnd() + '…';
};
