import type { ItemGuardado } from '@/lib/tipos';

const CLAVE = 'carrito';
export const MAX_ITEMS_CARRITO = 30;
export const MAX_CANTIDAD = 99;
const ID_MAXIMO = 2_147_483_647; // entero de 32 bits (límite típico de un id en Postgres)

/**
 * Valida cualquier cosa que venga del navegador o de una petición: solo deja pasar
 * enteros positivos acotados, une duplicados y limita la cantidad de líneas.
 * Nunca confía en precios, nombres ni URLs guardados por el cliente.
 */
export function sanitizarItems(entrada: unknown): ItemGuardado[] {
  if (!Array.isArray(entrada)) return [];
  const mapa = new Map<number, number>();

  for (const crudo of entrada.slice(0, 200)) {
    const it = (crudo ?? {}) as Record<string, unknown>;
    const id = Number(it.id_variante);
    const cantidad = Number(it.cantidad);
    if (!Number.isInteger(id) || id <= 0 || id > ID_MAXIMO) continue;
    if (!Number.isInteger(cantidad) || cantidad < 1) continue;
    if (!mapa.has(id) && mapa.size >= MAX_ITEMS_CARRITO) continue;
    mapa.set(id, Math.min(MAX_CANTIDAD, (mapa.get(id) ?? 0) + Math.min(cantidad, MAX_CANTIDAD)));
  }

  return [...mapa].map(([id_variante, cantidad]) => ({ id_variante, cantidad }));
}

export function leerCarrito(): ItemGuardado[] {
  try {
    return sanitizarItems(JSON.parse(localStorage.getItem(CLAVE) || '[]'));
  } catch {
    return [];
  }
}

/** Devuelve false si el navegador no permite guardar (modo privado, cuota llena, etc.). */
export function guardarCarrito(items: ItemGuardado[]): boolean {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sanitizarItems(items)));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event('carritoActualizado'));
  return true;
}

export const totalUnidades = (items: ItemGuardado[]) =>
  items.reduce((acc, it) => acc + it.cantidad, 0);
