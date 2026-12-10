import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { ItemCarrito, ItemGuardado, ProductoPublico, VariantePublica } from '@/lib/tipos';

const MAX_PRODUCTOS = 500;

/* ---------- Sanitización: lo que sale de la base de datos se valida antes de llegar a la interfaz ---------- */

const texto = (v: unknown, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const numero = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const entero = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= 2_147_483_647 ? n : null;
};

// Solo https: evita esquemas como javascript: o data: en src/href y mixed content.
const urlSegura = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 2048 && /^https:\/\/[^\s"'<>\\]+$/i.test(v);

// El color se usa en un estilo en línea: solo se acepta un hexadecimal.
const colorSeguro = (v: unknown) => {
  const c = texto(v, 9);
  return /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#cccccc';
};

/**
 * Convierte una fila de `productos` en un objeto público. Se arma campo por campo
 * (lista blanca), así que `costo_unitario` y cualquier columna interna NUNCA llegan al navegador.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function aProducto(fila: any): ProductoPublico | null {
  const id = entero(fila?.id_producto);
  if (id === null) return null;

  const oferta = numero(fila.precio_oferta);
  const imagenes = (Array.isArray(fila.imagenes) ? fila.imagenes : [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((i: any) => urlSegura(i?.url))
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .sort((a: any, b: any) => (Number(a.orden) || 0) - (Number(b.orden) || 0))
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((i: any) => ({ url: i.url as string }));

  return {
    id_producto: id,
    nombre: texto(fila.nombre, 200),
    categoria: texto(fila.categoria, 60),
    descripcion: texto(fila.descripcion),
    material: texto(fila.material),
    genero: texto(fila.genero, 30),
    precio_venta: numero(fila.precio_venta),
    precio_oferta: oferta > 0 ? oferta : null,
    imagenes,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function aVariante(fila: any): VariantePublica | null {
  const id = entero(fila?.id_variante);
  const idProducto = entero(fila?.id_producto);
  if (id === null || idProducto === null) return null;
  return {
    id_variante: id,
    id_producto: idProducto,
    talle: texto(fila.talle, 20),
    color: texto(fila.color, 40),
    color_hex: colorSeguro(fila.color_hex),
    stock: Math.floor(numero(fila.stock)),
  };
}

const noNulos = <T,>(x: T | null): x is T => x !== null;

/* ---------- Consultas ---------- */

// Columnas públicas de `productos`. Se piden por nombre (nunca `*`) para no traer `costo_unitario`.
const COLUMNAS_BASE = 'id_producto, nombre, categoria, descripcion, material, precio_venta, genero';

// `precio_oferta` es opcional: se detecta una vez si la columna existe y es legible.
let conOferta: boolean | null = null;

async function columnasProducto(): Promise<string> {
  if (conOferta === null) {
    const { error } = await createClient().from('productos').select('precio_oferta').limit(1);
    if (!error) conOferta = true;
    else if (['42703', '42501', 'PGRST204'].includes(error.code)) conOferta = false;
    else return COLUMNAS_BASE; // error transitorio: se usa lo básico y se reintenta la próxima vez
  }
  return conOferta ? `${COLUMNAS_BASE}, precio_oferta` : COLUMNAS_BASE;
}

/** Catálogo completo de productos publicados (con al menos una imagen). */
export const obtenerCatalogo = cache(async (): Promise<ProductoPublico[]> => {
  const { data, error } = await createClient()
    .from('productos')
    .select(`${await columnasProducto()}, imagenes!inner(*)`)
    .eq('estado', true)
    .order('id_producto', { ascending: false })
    .limit(MAX_PRODUCTOS);

  if (error) {
    console.error('[catalogo]', error.message);
    throw new Error('No se pudo cargar el catálogo.');
  }
  return (data ?? []).map(aProducto).filter(noNulos);
});

export const obtenerProducto = cache(async (id: number): Promise<ProductoPublico | null> => {
  const { data, error } = await createClient()
    .from('productos')
    .select(`${await columnasProducto()}, imagenes!inner(*)`)
    .eq('id_producto', id)
    .eq('estado', true)
    .maybeSingle();

  if (error) {
    console.error('[producto]', error.message);
    throw new Error('No se pudo cargar el producto.');
  }
  return data ? aProducto(data) : null;
});

/** Variantes con stock. Si falla, devuelve vacío (la página avisa que consulte por WhatsApp). */
export const obtenerVariantes = cache(async (idProducto: number): Promise<VariantePublica[]> => {
  const { data, error } = await createClient()
    .from('variantes')
    .select('id_variante, id_producto, talle, color, color_hex, stock')
    .eq('id_producto', idProducto)
    .gt('stock', 0);

  if (error) {
    console.error('[variantes]', error.message);
    return [];
  }
  return (data ?? []).map(aVariante).filter(noNulos);
});

export const obtenerRelacionados = cache(
  async (categoria: string, excluirId: number): Promise<ProductoPublico[]> => {
    const { data, error } = await createClient()
      .from('productos')
      .select(`${await columnasProducto()}, imagenes!inner(*)`)
      .eq('estado', true)
      .eq('categoria', categoria)
      .neq('id_producto', excluirId)
      .limit(5);

    if (error) {
      console.error('[relacionados]', error.message);
      return [];
    }
    return (data ?? []).map(aProducto).filter(noNulos);
  }
);

/**
 * Carrito: recibe solo ids y cantidades (ya validados) y devuelve nombre, precio, stock e imagen
 * REALES, sin caché. El precio que se muestra y se envía por WhatsApp sale de acá, no del navegador.
 */
export async function obtenerItemsCarrito(
  guardados: ItemGuardado[]
): Promise<{ items: ItemCarrito[]; noDisponibles: number[] }> {
  const supabase = createClient({ sinCache: true });

  const { data: filasVar, error: errVar } = await supabase
    .from('variantes')
    .select('id_variante, id_producto, talle, color, color_hex, stock')
    .in('id_variante', guardados.map((g) => g.id_variante));
  if (errVar) throw new Error(errVar.message);

  const listaVariantes: VariantePublica[] = (filasVar ?? []).map(aVariante).filter(noNulos);
  const variantes = new Map<number, VariantePublica>(listaVariantes.map((v) => [v.id_variante, v]));
  const idsProducto = [...new Set(listaVariantes.map((v) => v.id_producto))];

  const productos = new Map<number, ProductoPublico>();
  if (idsProducto.length > 0) {
    const { data: filasProd, error: errProd } = await supabase
      .from('productos')
      .select(`${await columnasProducto()}, imagenes(*)`)
      .in('id_producto', idsProducto)
      .eq('estado', true);
    if (errProd) throw new Error(errProd.message);
    const listaProductos: ProductoPublico[] = (filasProd ?? []).map(aProducto).filter(noNulos);
    listaProductos.forEach((p) => productos.set(p.id_producto, p));
  }

  const items: ItemCarrito[] = [];
  const noDisponibles: number[] = [];

  for (const g of guardados) {
    const v = variantes.get(g.id_variante);
    const p = v ? productos.get(v.id_producto) : undefined;
    if (!v || !p) {
      noDisponibles.push(g.id_variante);
      continue;
    }
    const oferta = p.precio_oferta;
    items.push({
      id_variante: v.id_variante,
      id_producto: p.id_producto,
      nombre: p.nombre,
      talle: v.talle,
      color: v.color,
      precio: oferta && oferta > 0 && oferta < p.precio_venta ? oferta : p.precio_venta,
      imagen: p.imagenes[0]?.url ?? null,
      stock: v.stock,
      cantidad: g.cantidad,
    });
  }

  return { items, noDisponibles };
}
