import Link from 'next/link';
import type { Metadata } from 'next';

import JsonLd from '@/app/componentes/JsonLd';
import MapaBajoDemanda from '@/app/componentes/MapaBajoDemanda';
import { titulos, WHATSAPP_URL } from '@/app/componentes/tienda';
import { urlFiltro } from '@/lib/rutas';
import { MAPAS, NOMBRE_SITIO, OG_BASE, REDES, RETIRO, RETIRO_PARQUE, SITE_URL } from '@/lib/sitio';

const TITULO = '¿Quiénes somos?';
const DESCRIPCION = `Conocé ${NOMBRE_SITIO}: K1000A: peluches, photocards, pulseras, llaveros y stickers kpop en San Miguel de Tucumán. Cómo comprar, puntos de retiro (sin envíos) y medios de pago.`;

const TITULO_META = 'Tienda kpop en Tucumán: quiénes somos, retiro y pagos';

export const metadata: Metadata = {
  title: TITULO_META,
  description: DESCRIPCION,
  alternates: { canonical: '/quienes-somos' },
  openGraph: { ...OG_BASE, title: `${TITULO_META} | ${NOMBRE_SITIO}`, description: DESCRIPCION, url: '/quienes-somos' },
};

const enlace = 'font-semibold text-magenta underline underline-offset-4';

export default function QuienesSomos() {
  const datos = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${SITE_URL}/quienes-somos#pagina`,
    url: `${SITE_URL}/quienes-somos`,
    name: `${TITULO} | ${NOMBRE_SITIO}`,
    description: DESCRIPCION,
    inLanguage: 'es-AR',
    about: { '@id': `${SITE_URL}/#tienda` },
    isPartOf: { '@id': `${SITE_URL}/#sitio` },
  };

  return (
    <main id="contenido" className="mx-auto w-full max-w-[900px] px-[5%] pb-24 pt-6 md:pb-24 md:pt-8">
      <JsonLd datos={datos} />

      <nav aria-label="Ruta" className="mb-4 text-[13px] text-apagado">
        <Link href="/" className="hover:text-ciruela hover:underline">Inicio</Link>
        <span className="mx-2">/</span>
        <span className="text-ciruela">{TITULO}</span>
      </nav>

      <h1 className={`${titulos.className} mb-6 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] md:text-[38px]`}>
        {TITULO}
      </h1>

      <div className="space-y-4 text-[16px] leading-relaxed text-ciruela-suave">
        <p>
          {NOMBRE_SITIO} es un emprendimiento de San Miguel de Tucumán para fans del kpop y de las cosas lindas. En el catálogo vas a encontrar{' '}
          <Link href={urlFiltro({ categoria: 'peluches' })} className={enlace}>peluches</Link>,{' '}
          <Link href={urlFiltro({ categoria: 'llaveros' })} className={enlace}>llaveros</Link>,{' '}
          <Link href={urlFiltro({ categoria: 'stickers' })} className={enlace}>stickers</Link>,{' '}
          <Link href={urlFiltro({ categoria: 'pulseras' })} className={enlace}>pulseras</Link> y{' '}
          <Link href={urlFiltro({ categoria: 'photocards' })} className={enlace}>photocards</Link> para coleccionar, regalar o llevar con vos todos los días.
        </p>

        <h2 className={`${titulos.className} !mt-8 text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[24px]`}>
          Cómo comprar
        </h2>
        <p>
          Recorré todo el catálogo desde el celular, filtrá por categoría y por precio, y sumá tus favoritos al carrito. Cuando termines, enviás el
          pedido por WhatsApp y te confirmamos el stock y dónde y cuándo retirarlo.
        </p>

        <h2 className={`${titulos.className} !mt-8 text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[24px]`}>
          Retiro en persona (no hacemos envíos)
        </h2>
        <p>
          Por ahora no hacemos envíos. Podés retirar tu pedido en {RETIRO.texto} o en {RETIRO_PARQUE.lugar}. El día y el horario los coordinamos
          por WhatsApp una vez confirmado tu pedido.
        </p>

        <h2 className={`${titulos.className} !mt-8 text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[24px]`}>
          Dónde encontrarnos
        </h2>
        <div className="grid gap-x-8 gap-y-8 !mt-5 md:grid-cols-2 md:gap-y-0">
          <MapaBajoDemanda
            titulo="José Ignacio Warnes 341"
            direccion={RETIRO.texto}
            incrustado={MAPAS.retiro.incrustado}
            enlace={MAPAS.retiro.enlace}
          />
          <MapaBajoDemanda
            titulo="Parque Avellaneda"
            direccion={RETIRO_PARQUE.lugar}
            incrustado={MAPAS.parque.incrustado}
            enlace={MAPAS.parque.enlace}
          />
        </div>

        <h2 className={`${titulos.className} !mt-8 text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[24px]`}>
          Medios de pago y contacto
        </h2>
        <p>
          Aceptamos pagos en efectivo y por transferencia. Si tenés dudas sobre un producto o querés saber si está disponible,{' '}
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={enlace}>escribinos por WhatsApp</a>. Y para ver las novedades,
          seguinos en <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className={enlace}>Instagram ({REDES.usuarioInstagram})</a>.
        </p>
      </div>

      <Link
        href="/filtro"
        className="mt-10 inline-flex h-12 items-center rounded-full bg-magenta px-10 text-[14px] font-bold text-white transition-colors hover:bg-ciruela focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta"
      >
        Ver el catálogo
      </Link>
    </main>
  );
}
