import { Suspense } from 'react';
import type { Metadata } from 'next';

import JsonLd from '@/app/componentes/JsonLd';
import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import { titulos } from '@/app/componentes/tienda';
import { obtenerCatalogo } from '@/lib/productos';
import { normalizar } from '@/lib/formato';
import Link from 'next/link';
import { urlFiltro } from '@/lib/rutas';
import { CATEGORIAS_SEO, categoriaSeo } from '@/lib/categorias';
import { MOSTRAR_FILTRO_GENERO, NOMBRE_SITIO, OG_BASE, RETIRO, RETIRO_PARQUE, SITE_URL } from '@/lib/sitio';
import type { ProductoPublico } from '@/lib/tipos';
import FiltroCliente from './FiltroCliente';

export type BaseFiltro = { genero?: string; categoria?: string };
type Seleccion = { genero: string; categoria: string };

const GENEROS: Record<string, string> = { mujer: ' de mujer', hombre: ' de hombre', unisex: ' unisex', ambos: ' unisex' };
const CATEGORIA_VALIDA = /^[\p{L}\p{N} -]+$/u;

const capitalizar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const coincide = (a: string, b: string) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));

/** Valida género y categoría que llegan de la URL; lo inválido se descarta. */
export function filtrosDe(generoCrudo: string, categoriaCruda: string): Seleccion {
  const g = generoCrudo.toLowerCase();
  const genero = g in GENEROS ? (g === 'ambos' ? 'unisex' : g) : '';
  const cat = categoriaCruda.slice(0, 40);
  const categoria = CATEGORIA_VALIDA.test(cat) ? normalizar(cat) : '';
  return { genero, categoria };
}

/** Los segmentos de ruta pueden llegar codificados (%C3%B1, %20…). */
export function decodificar(valor: string): string {
  try {
    return decodeURIComponent(valor);
  } catch {
    return '';
  }
}

function tieneProductos(productos: ProductoPublico[], sel: Seleccion) {
  return productos.some((p) => {
    if (sel.categoria && !coincide(normalizar(p.categoria || ''), sel.categoria)) return false;
    const g = normalizar(p.genero || '');
    if (sel.genero === 'hombre' && g !== 'hombre' && g !== 'unisex') return false;
    if (sel.genero === 'mujer' && g !== 'mujer' && g !== 'unisex') return false;
    if (sel.genero === 'unisex' && g !== 'unisex') return false;
    return true;
  });
}

/** Texto breve y propio de cada página de categoría (solo datos reales de la tienda). */
function introDe(sel: Seleccion): string {
  const seo = !sel.genero ? categoriaSeo(sel.categoria) : undefined;
  if (seo) return seo.intro;
  const cat = sel.categoria ? capitalizar(sel.categoria) : '';
  if (sel.genero && cat) {
    return `${cat} (${sel.genero}) en ${NOMBRE_SITIO}. Retiralos en ${RETIRO.texto} o en ${RETIRO_PARQUE.lugar}. No hacemos envíos.`;
  }
  if (sel.genero) {
    return `Productos (${sel.genero}) en ${NOMBRE_SITIO}, con retiro en ${RETIRO.corto} o ${RETIRO_PARQUE.corto}. No hacemos envíos.`;
  }
  return `${cat} en ${NOMBRE_SITIO}. Mirá los modelos disponibles, consultá stock por WhatsApp y retiralos en ${RETIRO.texto} o en ${RETIRO_PARQUE.lugar}. No hacemos envíos.`;
}

export async function metadataFiltro(sel: Seleccion, esVariante = false): Promise<Metadata> {
  const productos = await obtenerCatalogo();

  const quien = sel.genero ? GENEROS[sel.genero] : '';
  const que = sel.categoria ? capitalizar(sel.categoria) : 'Productos';
  const seo = !sel.genero ? categoriaSeo(sel.categoria) : undefined;
  const titulo = seo
    ? seo.titulo
    : sel.genero || sel.categoria
      ? `${que}${quien} kpop en Tucumán`
      : 'Catálogo kpop en Tucumán: peluches, photocards, pulseras y más';
  const descripcion = seo
    ? seo.descripcion
    : sel.genero || sel.categoria
      ? `${que}${quien} en ${NOMBRE_SITIO} (K1000A). Mirá el catálogo, filtrá por categoría y precio, y retiralo en Tucumán.`
      : `Catálogo completo de K1000A: peluches, photocards, pulseras, llaveros y stickers kpop. Filtrá por categoría y precio. Retiro en Tucumán, sin envíos.`;

  // La canónica es siempre la URL limpia: /mujer, /categoria/tops, /hombre/pantalones…
  const canonical = urlFiltro(sel);

  // Búsquedas, rangos de precio, orden, páginas sin productos y las páginas por género
  // (que repiten el mismo catálogo mientras el filtro de género está apagado) no se indexan.
  const noIndexar = esVariante || !tieneProductos(productos, sel) || (Boolean(sel.genero) && !MOSTRAR_FILTRO_GENERO);

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical },
    openGraph: { ...OG_BASE, title: titulo, description: descripcion, url: canonical },
    ...(noIndexar ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function PaginaFiltro({ base }: { base?: BaseFiltro }) {
  const productos = await obtenerCatalogo();
  const sel = { genero: base?.genero ?? '', categoria: base?.categoria ?? '' };
  const hayBase = Boolean(sel.genero || sel.categoria);
  const inicial = hayBase ? productos.filter((p) => tieneProductos([p], sel)) : productos;
  const seo = !sel.genero ? categoriaSeo(sel.categoria) : undefined;
  const tituloInicial = seo
    ? seo.h1
    : hayBase
      ? [capitalizar(sel.genero), capitalizar(sel.categoria)].filter(Boolean).join(' · ')
      : 'Todos los productos';

  const intro = hayBase ? introDe(sel) : undefined;

  // Datos estructurados: migas de pan + listado de productos de la categoría
  const migas = [{ nombre: 'Inicio', url: `${SITE_URL}/` }];
  if (sel.genero) migas.push({ nombre: capitalizar(sel.genero), url: `${SITE_URL}${urlFiltro({ genero: sel.genero })}` });
  if (sel.categoria) migas.push({ nombre: capitalizar(sel.categoria), url: `${SITE_URL}${urlFiltro(sel)}` });
  const datos = hayBase && inicial.length > 0
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: migas.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.nombre, item: m.url })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: tituloInicial,
          url: `${SITE_URL}${urlFiltro(sel)}`,
          description: intro,
          inLanguage: 'es-AR',
          isPartOf: { '@id': `${SITE_URL}/#sitio` },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: inicial.slice(0, 24).map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: `${SITE_URL}/filtro/${p.id_producto}`,
              name: p.nombre,
            })),
          },
        },
      ]
    : null;

  return (
    <>
      {datos && <JsonLd datos={datos} />}
      {/* Mientras se carga el filtro interactivo se muestra el catálogo ya renderizado (sirve también a buscadores). */}
      <Suspense
        fallback={
          <main id="contenido" className="mx-auto w-full max-w-[1600px] px-[5%] pb-24 pt-6 md:pb-20 md:pt-8">
            <h1 className={`${titulos.className} mb-3 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] md:text-[38px]`}>
              {tituloInicial}
            </h1>
            {intro && <p className="mb-6 max-w-[640px] text-[14px] leading-relaxed text-ciruela-suave">{intro}</p>}
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
              {inicial.slice(0, 12).map((p) => (
                <TarjetaProducto key={p.id_producto} producto={p} />
              ))}
            </div>
          </main>
        }
      >
        <FiltroCliente productos={productos} base={base} intro={intro} tituloSeo={seo?.h1} />
      </Suspense>

      {/* Texto propio de la categoría + enlaces a las demás: va fuera del filtro interactivo para que siempre esté en el HTML. */}
      {seo && (
        <section aria-labelledby="sobre-categoria" className="mx-auto w-full max-w-[900px] px-[5%] pb-24 md:pb-20">
          <h2 id="sobre-categoria" className={`${titulos.className} mb-4 text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[26px]`}>
            {seo.h1}: comprá en {NOMBRE_SITIO}
          </h2>
          <div className="space-y-3 text-[15px] leading-relaxed text-ciruela-suave">
            {seo.texto.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <nav aria-label="Otras categorías" className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px]">
            <span className="font-bold">Mirá también:</span>
            {CATEGORIAS_SEO.filter((c) => c.slug !== seo.slug).map((c) => (
              <Link key={c.slug} href={urlFiltro({ categoria: c.slug })} className="font-semibold text-magenta underline underline-offset-4">
                {capitalizar(c.slug)}
              </Link>
            ))}
            <Link href="/" className="font-semibold text-magenta underline underline-offset-4">Inicio</Link>
          </nav>
        </section>
      )}
    </>
  );
}
