import { Unbounded, Figtree } from 'next/font/google';

/** Títulos: Unbounded, ancha y redondeada, en eco del peso del logo K.1000.A */
export const titulos = Unbounded({ subsets: ['latin'], weight: ['500', '700', '800'], display: 'swap' });
/** Texto corrido */
export const cuerpo = Figtree({ subsets: ['latin'], display: 'swap' });

export const WHATSAPP_NUMERO = '5493815145484';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  'Hola K.1000.A, quería consultar por un producto.'
)}`;

/**
 * Cómo se llama en pantalla la segunda opción de cada producto (en la base de datos sigue siendo `talle`).
 * Para peluches puede ser el tamaño; si preferís otro nombre (modelo, versión…), cambialo acá.
 */
export const ETIQUETA_VARIANTE = 'Tamaño';
