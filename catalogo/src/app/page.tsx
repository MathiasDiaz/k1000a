import Link from 'next/link';
import type { Metadata } from 'next';

import BarraAnuncios from '@/app/componentes/BarraAnuncios';
import HeroSlider, { type Slide } from '@/app/componentes/HeroSlider';
import CategoriasCarrusel, { type CategoriaItem } from '@/app/componentes/CategoriasCarrusel';
import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import JsonLd from '@/app/componentes/JsonLd';
import { titulos, WHATSAPP_NUMERO, WHATSAPP_URL } from '@/app/componentes/tienda';
import { obtenerCatalogo } from '@/lib/productos';
import { normalizar } from '@/lib/formato';
import { urlFiltro } from '@/lib/rutas';
import { DESCRIPCION_SITIO, LOGO_URL, NOMBRE_SITIO, NOMBRES_ALTERNATIVOS, MAPAS, OG_BASE, PALABRAS_CLAVE, REDES, RETIRO, RETIRO_PARQUE, SITE_URL, SLOGAN, TITULO_HOME } from '@/lib/sitio';
import Estrellita from '@/app/componentes/Estrellita';
import type { ProductoPublico } from '@/lib/tipos';

export const revalidate = 60;

const TITULO = TITULO_HOME;

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRIPCION_SITIO,
  alternates: { canonical: '/' },
  openGraph: { ...OG_BASE, title: TITULO, description: DESCRIPCION_SITIO, url: '/' },
};

const CATEGORIAS = [
  { nombre: 'Peluches', href: urlFiltro({ categoria: 'peluches' }), clave: 'peluche' },
  { nombre: 'Photocards', href: urlFiltro({ categoria: 'photocards' }), clave: 'photocard' },
  { nombre: 'Pulseras', href: urlFiltro({ categoria: 'pulseras' }), clave: 'pulsera' },
  { nombre: 'Llaveros', href: urlFiltro({ categoria: 'llaveros' }), clave: 'llavero' },
  { nombre: 'Stickers', href: urlFiltro({ categoria: 'stickers' }), clave: 'sticker' },
];

// Preguntas frecuentes (texto visible en la portada + datos estructurados). Solo datos reales de la tienda.
const PREGUNTAS = [
  {
    pregunta: '¿Dónde comprar peluches, photocards y pulseras kpop en Tucumán?',
    respuesta: `En ${NOMBRE_SITIO} (K1000A), en San Miguel de Tucumán. Elegís en el catálogo, nos mandás el pedido por WhatsApp y lo retirás en ${RETIRO.texto} o en ${RETIRO_PARQUE.lugar}.`,
  },
  {
    pregunta: '¿Hacen envíos?',
    respuesta: 'No. Todos los pedidos se retiran en persona; el punto, el día y el horario se coordinan por WhatsApp.',
  },
  {
    pregunta: '¿Cómo hago un pedido?',
    respuesta: 'Elegí tus productos, agregalos al carrito y enviá el pedido por WhatsApp. Te confirmamos el stock y coordinamos el retiro.',
  },
  {
    pregunta: '¿Qué medios de pago aceptan?',
    respuesta: 'Efectivo y transferencia.',
  },
];

const SLIDES_BASE: Omit<Slide, 'imagen'>[] = [
  { titulo: 'Tus favoritos kpop, en la palma de tu mano', texto: 'Peluches, llaveros, stickers, pulseras y photocards para coleccionar y regalar.', cta: 'Ver catálogo', href: '#catalogo' },
  { titulo: 'Recién llegados', texto: 'Mirá lo último que sumamos y reservalo por WhatsApp.', cta: 'Ver novedades', href: '/filtro' },
  { titulo: 'Retiralo en persona', texto: 'En José Ignacio Warnes 341 o en Parque Avellaneda. No hacemos envíos.', cta: 'Dónde retirar', href: '/quienes-somos' },
];

// Textos de la franja de confianza
const CONFIANZA = [
  { titulo: 'Dos puntos de retiro', detalle: 'Warnes 341 o Parque Avellaneda, a coordinar por WhatsApp.', icono: <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /> },
  { titulo: 'Atención personalizada', detalle: 'Consultá modelos y stock por WhatsApp.', icono: <path d="M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5" /> },
  { titulo: 'Medios de pago', detalle: 'Efectivo y transferencia.', icono: <path d="M3 6h18v12H3zM3 10h18M7 15h4" /> },
];

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta';

const mezclar = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function Seccion({ id, titulo, href, items }: { id?: string; titulo: string; href: string; items: ProductoPublico[] }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-7">
        <h2 className={`${titulos.className} flex items-center gap-3 text-[24px] font-extrabold leading-none tracking-[-0.02em] md:text-[34px]`}>
          <Estrellita size={18} className="shrink-0 text-magenta" />
          {titulo}
        </h2>
        <Link href={href} className={`whitespace-nowrap rounded-full border border-magenta px-4 py-2 text-[13px] font-bold text-magenta transition-colors hover:bg-magenta hover:text-white ${foco}`}>
          Ver todo<span className="sr-only"> {titulo.toLowerCase()}</span>
        </Link>
      </div>

      {/* Celular: fila con swipe. Escritorio: grilla de 5 */}
      <div className="-mx-[5%] flex snap-x gap-3 overflow-x-auto px-[5%] pb-3 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((prod) => (
          <div key={prod.id_producto} className="w-[46%] shrink-0 snap-start sm:w-[32%] lg:w-auto">
            <TarjetaProducto producto={prod} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const productos = await obtenerCatalogo();

  const todos = mezclar(productos);

  // Ningún producto (ni nombre) se repite entre secciones: así no hay títulos duplicados en la página.
  const usados = new Set<string>();
  const clave = (p: ProductoPublico) => normalizar(p.nombre || '') || String(p.id_producto);
  const tomar = (lista: ProductoPublico[], cantidad: number) => {
    const vistos = new Set<string>();
    const libres = lista.filter((p) => {
      const k = clave(p);
      if (usados.has(k) || vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
    const elegidos = libres.slice(0, cantidad);
    elegidos.forEach((p) => usados.add(clave(p)));
    return elegidos;
  };

  const delaCategoria = (clave: string) => mezclar(productos.filter((p) => normalizar(p.categoria).includes(clave)));
  const destacados = tomar(todos, 5);
  const peluches = tomar(delaCategoria('peluche'), 5);
  const photocards = tomar(delaCategoria('photocard'), 5);
  const pulseras = tomar(delaCategoria('pulsera'), 5);

  // Cada slide toma la foto de un producto real
  const slides: Slide[] = SLIDES_BASE.map((s, i) => ({ ...s, imagen: todos[i]?.imagenes[0]?.url }));

  // Círculos de categorías: usan la foto de un producto de esa categoría, si existe
  const categorias: CategoriaItem[] = CATEGORIAS.map((c) => {
    const prod = productos.find((p) => normalizar(p.categoria).includes(c.clave));
    return { nombre: c.nombre, href: c.href, imagen: prod?.imagenes[0]?.url };
  });

  const secciones = [
    { id: 'catalogo', titulo: 'Lo más buscado', href: '/filtro', items: destacados },
    { titulo: 'Peluches', href: urlFiltro({ categoria: 'peluches' }), items: peluches },
    { titulo: 'Photocards', href: urlFiltro({ categoria: 'photocards' }), items: photocards },
    { titulo: 'Pulseras', href: urlFiltro({ categoria: 'pulseras' }), items: pulseras },
  ].filter((s) => s.items.length > 0);

  const datosEstructurados = [
    {
      '@context': 'https://schema.org',
      '@type': 'Store',
      '@id': `${SITE_URL}/#tienda`,
      name: NOMBRE_SITIO,
      alternateName: NOMBRES_ALTERNATIVOS,
      url: SITE_URL,
      description: DESCRIPCION_SITIO,
      telephone: `+${WHATSAPP_NUMERO}`,
      logo: `${SITE_URL}${LOGO_URL}`,
      hasMap: MAPAS.retiro.enlace,
      slogan: SLOGAN,
      image: [`${SITE_URL}/og.jpg`, `${SITE_URL}${LOGO_URL}`],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: `+${WHATSAPP_NUMERO}`,
        availableLanguage: 'es',
        areaServed: 'AR-T',
      },
      areaServed: { '@type': 'AdministrativeArea', name: 'Tucumán, Argentina' },
      address: {
        '@type': 'PostalAddress',
        streetAddress: RETIRO.calle,
        addressLocality: RETIRO.localidad,
        addressRegion: RETIRO.provincia,
        addressCountry: 'AR',
      },
      sameAs: [REDES.instagram],
      paymentAccepted: 'Efectivo, Transferencia bancaria',
      currenciesAccepted: 'ARS',
      keywords: PALABRAS_CLAVE.join(', '),
      knowsAbout: ['Merchandising kpop', 'Peluches', 'Photocards', 'Pulseras', 'Llaveros', 'Stickers'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `Catálogo de ${NOMBRE_SITIO}`,
        itemListElement: CATEGORIAS.map((c) => ({
          '@type': 'OfferCatalog',
          name: `${c.nombre} kpop en Tucumán`,
          url: `${SITE_URL}${c.href}`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#sitio`,
      name: NOMBRE_SITIO,
      alternateName: NOMBRES_ALTERNATIVOS,
      url: SITE_URL,
      inLanguage: 'es-AR',
      publisher: { '@id': `${SITE_URL}/#tienda` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: PREGUNTAS.map((q) => ({
        '@type': 'Question',
        name: q.pregunta,
        acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
      })),
    },
  ];

  return (
    <main id="contenido" className="min-h-screen bg-papel text-ciruela">
      <JsonLd datos={datosEstructurados} />
      <h1 className="sr-only">{NOMBRE_SITIO} (K1000A): peluches, photocards y pulseras kpop en Tucumán</h1>

      <BarraAnuncios />

      <HeroSlider slides={slides} />

      {/* CONFIANZA */}
      <section aria-label="Beneficios" className="mx-auto grid w-full max-w-[1600px] gap-6 px-[5%] py-8 md:grid-cols-3 md:gap-0 md:py-10">
        {CONFIANZA.map((c, i) => (
          <div key={c.titulo} className={`flex flex-col items-center text-center md:px-6 ${i > 0 ? 'md:border-l md:border-linea' : ''}`}>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rosa text-magenta">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {c.icono}
              </svg>
            </span>
            <p className="mt-3 text-[16px] font-bold">{c.titulo}</p>
            <p className="mt-0.5 max-w-[280px] text-[14px] text-apagado">{c.detalle}</p>
          </div>
        ))}
      </section>

      <div className="mx-auto w-full max-w-[1600px] space-y-14 px-[5%] pb-16 md:space-y-20">
        <CategoriasCarrusel items={categorias} />

        {productos.length === 0 && (
          <div className="py-10 text-center">
            <p className="mb-3 text-apagado">Todavía no hay productos publicados.</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-[14px] font-bold text-magenta underline underline-offset-[5px]">
              Consultanos por WhatsApp
            </a>
          </div>
        )}

        {secciones.map((s) => (
          <Seccion key={s.titulo} id={s.id} titulo={s.titulo} href={s.href} items={s.items} />
        ))}

        {productos.length > 0 && (
          <div className="text-center">
            <Link
              href="/filtro"
              className={`inline-flex h-12 items-center rounded-full bg-magenta px-10 text-[15px] font-bold text-white transition-colors hover:bg-ciruela ${foco}`}
            >
              Ver todo el catálogo
            </Link>
          </div>
        )}
      </div>

      {/* TEXTO DE PRESENTACIÓN: marca, retiro y redes */}
      <section aria-labelledby="sobre-k1000a" className="mx-auto w-full max-w-[900px] px-[5%] pb-16 md:pb-24">
        <h2 id="sobre-k1000a" className={`${titulos.className} mb-5 text-[22px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[30px]`}>
          K1000A: peluches, photocards y pulseras kpop en Tucumán
        </h2>
        <div className="space-y-4 text-[16px] leading-relaxed text-ciruela-suave">
          <p>
            {NOMBRE_SITIO} (también escrito K1000A) es un emprendimiento de San Miguel de Tucumán con merch kpop y cositas lindas:{' '}
            <Link href={urlFiltro({ categoria: 'peluches' })} className="font-semibold text-magenta underline underline-offset-4">peluches</Link>,{' '}
            <Link href={urlFiltro({ categoria: 'photocards' })} className="font-semibold text-magenta underline underline-offset-4">photocards</Link>,{' '}
            <Link href={urlFiltro({ categoria: 'pulseras' })} className="font-semibold text-magenta underline underline-offset-4">pulseras</Link>,{' '}
            <Link href={urlFiltro({ categoria: 'llaveros' })} className="font-semibold text-magenta underline underline-offset-4">llaveros</Link> y{' '}
            <Link href={urlFiltro({ categoria: 'stickers' })} className="font-semibold text-magenta underline underline-offset-4">stickers</Link>.
          </p>
          <p>
            No hacemos envíos: los pedidos se retiran en persona en {RETIRO.texto} o en {RETIRO_PARQUE.lugar}. Elegí tus productos, mandanos el pedido
            por WhatsApp y coordinamos el punto, el día y el horario. Más información en <Link href="/quienes-somos" className="font-semibold text-magenta underline underline-offset-4">¿Quiénes somos?</Link>
          </p>
          <p>
            Seguinos en <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-magenta underline underline-offset-4">Instagram ({REDES.usuarioInstagram})</a> para ver las novedades.
            Para consultar modelos, stock o medios de pago (efectivo y transferencia),{' '}
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-magenta underline underline-offset-4">escribinos por WhatsApp</a>.
          </p>
        </div>

        <div className="mt-10">
          <h2 className={`${titulos.className} mb-4 text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[24px]`}>
            Preguntas frecuentes
          </h2>
          <div className="space-y-5">
            {PREGUNTAS.map((q) => (
              <div key={q.pregunta}>
                <h3 className="text-[16px] font-bold">{q.pregunta}</h3>
                <p className="mt-1 text-[16px] leading-relaxed text-ciruela-suave">{q.respuesta}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-ciruela text-papel">
        <div className="mx-auto grid max-w-[1600px] gap-8 px-[5%] pb-24 pt-10 md:grid-cols-[2fr_1fr_1fr_1.6fr] md:pb-14 md:pt-14">
          <div>
            <div className={`${titulos.className} mb-3 flex items-center gap-2 text-[26px] font-extrabold leading-none tracking-[-0.03em] text-rosa`}>
              <Estrellita size={16} className="text-rosa" />
              {NOMBRE_SITIO}
            </div>
            <p className="max-w-[320px] text-[14px] leading-relaxed text-papel/70">
              Peluches, photocards, pulseras, llaveros y stickers kpop en Tucumán. Sin envíos: retiro en {RETIRO.corto} o {RETIRO_PARQUE.corto}.
            </p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-[14px] font-semibold text-rosa underline underline-offset-[5px]">
              Escribinos por WhatsApp
            </a>
          </div>
          <nav aria-label="Comprar" className="flex flex-col gap-2 text-[14px]">
            <span className="mb-1 text-[14px] font-bold text-rosa">Comprar</span>
            {CATEGORIAS.slice(0, 3).map((c) => (
              <Link key={c.nombre} href={c.href} className="text-papel/70 transition-colors hover:text-white">{c.nombre}</Link>
            ))}
          </nav>
          <nav aria-label="Más categorías" className="flex flex-col gap-2 text-[14px]">
            <span className="mb-1 text-[14px] font-bold text-rosa">Más</span>
            {CATEGORIAS.slice(3).map((c) => (
              <Link key={c.nombre} href={c.href} className="text-papel/70 transition-colors hover:text-white">{c.nombre}</Link>
            ))}
            <Link href="/filtro" className="text-papel/70 transition-colors hover:text-white">Todo el catálogo</Link>
            <Link href="/quienes-somos" className="text-papel/70 transition-colors hover:text-white">¿Quiénes somos?</Link>
          </nav>
          <div className="flex flex-col gap-2 text-[14px]">
            <span className="mb-1 text-[14px] font-bold text-rosa">Retiro (sin envíos)</span>
            <p className="text-papel/70">
              <span className="font-semibold text-white">Warnes:</span> {RETIRO.texto}{' '}
              <a href={MAPAS.retiro.enlace} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline underline-offset-4 hover:text-white">
                Cómo llegar<span className="sr-only"> a Warnes (se abre en Google Maps)</span>
              </a>
            </p>
            <p className="text-papel/70">
              <span className="font-semibold text-white">Parque:</span> {RETIRO_PARQUE.lugar}.{' '}
              <a href={MAPAS.parque.enlace} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline underline-offset-4 hover:text-white">
                Cómo llegar<span className="sr-only"> al Parque Avellaneda (se abre en Google Maps)</span>
              </a>
            </p>
            <div className="mt-1 flex gap-5">
              <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className="text-papel/70 underline underline-offset-[5px] transition-colors hover:text-white">
                Instagram {REDES.usuarioInstagram}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
