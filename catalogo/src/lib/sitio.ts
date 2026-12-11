/** Nombre oficial. Las otras formas con las que la gente te busca van como nombre alternativo. */
export const NOMBRE_SITIO = 'K.1000.A';
export const NOMBRES_ALTERNATIVOS = ['K1000A', 'K 1000 A', 'k.1000.a_29'];

export const SLOGAN = 'Peluches, photocards, pulseras, llaveros y stickers kpop en Tucumán';

/** Título de la portada: nombre de la marca escrito de las dos formas en que la gente la busca + productos + ciudad. */
export const TITULO_HOME = `${NOMBRE_SITIO} (K1000A) | Peluches, Photocards y Pulseras en Tucumán`;

export const DESCRIPCION_SITIO =
  'K1000A: peluches, photocards, pulseras, llaveros y stickers kpop en Tucumán. Elegí en el catálogo y retiralo en Warnes 341 o Parque Avellaneda.';

/** Palabras clave principales (las usan el meta keywords y los datos estructurados). */
export const PALABRAS_CLAVE = [
  'K1000A',
  'K.1000.A',
  'peluches Tucumán',
  'photocards Tucumán',
  'pulseras Tucumán',
  'llaveros kpop',
  'stickers kpop',
  'merch kpop Tucumán',
  'tienda kpop Tucumán',
];

/**
 * URL pública del sitio (sin barra final). Definila en producción con NEXT_PUBLIC_SITE_URL,
 * por ejemplo https://www.tudominio.com.ar. Se usa en canonical, sitemap, robots y datos estructurados.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/+$/, '');

// Si en producción quedó localhost, sitemap, canonical y datos estructurados salen mal: avisar fuerte en el build.
if (typeof window === 'undefined' && process.env.NODE_ENV === 'production') {
  if (SITE_URL.includes('localhost')) {
    console.warn('[SEO] Falta NEXT_PUBLIC_SITE_URL: el sitio se está generando con http://localhost:3000.');
  } else if (!process.env.NEXT_PUBLIC_SITE_URL && SITE_URL.endsWith('.vercel.app')) {
    console.warn(`[SEO] Falta NEXT_PUBLIC_SITE_URL: el canonical apunta a ${SITE_URL} en vez de tu dominio propio.`);
  }
}

/** Imagen que se ve al compartir el link (WhatsApp, Instagram, etc.): 1200x630, liviana. */
export const IMAGEN_OG = { url: '/og.jpg', width: 1200, height: 630, alt: `${NOMBRE_SITIO} — ${SLOGAN}` };
export const LOGO_URL = '/logo.png';

export const OG_BASE = {
  type: 'website' as const,
  locale: 'es_AR',
  siteName: NOMBRE_SITIO,
  images: [IMAGEN_OG],
};

export const REDES = {
  instagram: 'https://www.instagram.com/k.1000.a_29',
  usuarioInstagram: '@k.1000.a_29',
} as const;

/** Este emprendimiento NO hace envíos: todo se retira en persona. */
export const HACE_ENVIOS = false;

/** Punto de retiro principal. */
export const RETIRO = {
  calle: 'José Ignacio Warnes 341',
  localidad: 'San Miguel de Tucumán',
  provincia: 'Tucumán',
  texto: 'José Ignacio Warnes 341, San Miguel de Tucumán, Tucumán',
  corto: 'Warnes 341',
} as const;

/** Segundo punto de retiro. Día y horario se coordinan por WhatsApp. */
export const RETIRO_PARQUE = {
  lugar: 'Parque Avellaneda, Tucumán',
  corto: 'Parque Avellaneda',
} as const;

/** Si algún día vuelve a ser útil filtrar por género (mujer / hombre / unisex), ponelo en true. */
export const MOSTRAR_FILTRO_GENERO = false;

/** Enlaces a Google Maps (sin API key): abrir la ubicación y mapa para incrustar. */
const mapa = (consulta: string) => ({
  consulta,
  enlace: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`,
  incrustado: `https://www.google.com/maps?q=${encodeURIComponent(consulta)}&output=embed`,
});
export const MAPAS = {
  retiro: mapa('José Ignacio Warnes 341, San Miguel de Tucumán, Tucumán, Argentina'),
  parque: mapa('Parque Avellaneda, San Miguel de Tucumán, Tucumán, Argentina'),
} as const;
