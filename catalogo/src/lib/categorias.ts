import { normalizar } from '@/lib/formato';

/**
 * Textos SEO de cada categoría principal. Son los que se usan en el título de la pestaña,
 * la descripción de Google, el <h1> y el texto de la página.
 * Podés editarlos libremente: lo importante es que sigan nombrando el producto + "Tucumán".
 */
export interface CategoriaSeo {
  /** Slug canónico de la URL: /categoria/peluches */
  slug: string;
  /** Formas con las que puede venir cargada la categoría en la base de datos (ya normalizadas). */
  aliases: string[];
  /** Título de la pestaña (el sitio le agrega " | K.1000.A"). */
  titulo: string;
  /** <h1> de la página. */
  h1: string;
  /** Descripción que muestra Google (idealmente hasta ~155 caracteres). */
  descripcion: string;
  /** Texto breve debajo del título. */
  intro: string;
  /** Texto largo al pie de la página (un párrafo por elemento). */
  texto: string[];
}

const RETIRO_TXT = 'Retiro en persona en Warnes 341 o en Parque Avellaneda, sin envíos.';

export const CATEGORIAS_SEO: CategoriaSeo[] = [
  {
    slug: 'peluches',
    aliases: ['peluche', 'peluches'],
    titulo: 'Peluches kpop en Tucumán',
    h1: 'Peluches kpop en Tucumán',
    descripcion: `Peluches kpop en Tucumán. Mirá modelos y precios en K1000A y consultá stock por WhatsApp. ${RETIRO_TXT}`,
    intro: 'Peluches kpop para coleccionar, decorar y regalar. Elegí tu favorito y retiralo en Tucumán.',
    texto: [
      'En K1000A (K.1000.A) reunimos peluches para fans del kpop y para quienes aman las cosas lindas. Son ideales para coleccionar, decorar tu cuarto o regalar a alguien especial.',
      'Cada peluche tiene su propia ficha con fotos, precio y las opciones disponibles. Si no encontrás el modelo que buscás, escribinos por WhatsApp y te contamos qué hay en stock.',
      'Comprar peluches en Tucumán es simple: elegí tus favoritos, mandanos el pedido por WhatsApp y coordinamos el punto, el día y el horario de retiro. Aceptamos efectivo y transferencia.',
    ],
  },
  {
    slug: 'photocards',
    aliases: ['photocard', 'photocards', 'photo card', 'photo cards'],
    titulo: 'Photocards kpop en Tucumán',
    h1: 'Photocards kpop en Tucumán',
    descripcion: `Photocards kpop en Tucumán. Mirá las disponibles en K1000A y consultá por WhatsApp. ${RETIRO_TXT}`,
    intro: 'Photocards kpop para armar tu colección. Mirá las disponibles y retiralas en Tucumán.',
    texto: [
      'En K1000A (K.1000.A) tenés photocards kpop para coleccionar, guardar en tu binder o decorar. Se suman novedades seguido, así que conviene pasar a ver el catálogo.',
      'Cada photocard tiene su ficha con foto y precio. Si buscás una en particular, consultanos por WhatsApp y te avisamos si la tenemos.',
      'Vendemos photocards en Tucumán con retiro en persona: elegís, nos escribís por WhatsApp y coordinamos dónde y cuándo retirarlas. Aceptamos efectivo y transferencia.',
    ],
  },
  {
    slug: 'pulseras',
    aliases: ['pulsera', 'pulseras'],
    titulo: 'Pulseras kpop en Tucumán',
    h1: 'Pulseras kpop en Tucumán',
    descripcion: `Pulseras kpop en Tucumán. Mirá los modelos y precios en K1000A y consultá por WhatsApp. ${RETIRO_TXT}`,
    intro: 'Pulseras para fans del kpop y para quienes aman las cosas lindas. Retiralas en Tucumán.',
    texto: [
      'En K1000A (K.1000.A) encontrás pulseras para fans del kpop: un accesorio para usar todos los días, combinar con tu estilo o regalar.',
      'Mirá cada modelo en su ficha con fotos y precio, y consultanos por WhatsApp si querés saber qué hay disponible.',
      'Las pulseras se retiran en persona en Tucumán, en Warnes 341 o en Parque Avellaneda. Coordinamos el día y el horario por WhatsApp y aceptamos efectivo y transferencia.',
    ],
  },
  {
    slug: 'llaveros',
    aliases: ['llavero', 'llaveros'],
    titulo: 'Llaveros kpop en Tucumán',
    h1: 'Llaveros kpop en Tucumán',
    descripcion: `Llaveros kpop en Tucumán. Mirá los modelos y precios en K1000A y consultá por WhatsApp. ${RETIRO_TXT}`,
    intro: 'Llaveros kpop para tus llaves, tu mochila o tu cartuchera. Retiralos en Tucumán.',
    texto: [
      'En K1000A (K.1000.A) tenés llaveros kpop para colgar en tus llaves, mochila o cartuchera, o para regalar.',
      'Cada llavero tiene su ficha con fotos y precio. Para consultar modelos o stock, escribinos por WhatsApp.',
      'Retirás tu pedido en persona en Tucumán (Warnes 341 o Parque Avellaneda). Aceptamos efectivo y transferencia.',
    ],
  },
  {
    slug: 'stickers',
    aliases: ['sticker', 'stickers'],
    titulo: 'Stickers kpop en Tucumán',
    h1: 'Stickers kpop en Tucumán',
    descripcion: `Stickers kpop en Tucumán. Mirá los modelos y precios en K1000A y consultá por WhatsApp. ${RETIRO_TXT}`,
    intro: 'Stickers kpop para decorar tu cuaderno, tu celular o lo que quieras. Retiralos en Tucumán.',
    texto: [
      'En K1000A (K.1000.A) tenés stickers kpop para decorar cuadernos, el celular, la notebook o tu rincón favorito.',
      'Mirá cada modelo en su ficha y consultanos por WhatsApp si querés saber qué hay en stock.',
      'Los stickers se retiran en persona en Tucumán, en Warnes 341 o en Parque Avellaneda. Aceptamos efectivo y transferencia.',
    ],
  },
];

/** Datos SEO de una categoría tal como viene de la base de datos o de la URL (singular o plural). */
export function categoriaSeo(valor: string): CategoriaSeo | undefined {
  const n = normalizar(valor || '');
  return CATEGORIAS_SEO.find((c) => c.aliases.includes(n));
}

/** Slug único para una categoría: "peluche" y "peluches" terminan siendo la misma página. */
export function slugCanonico(valor: string): string {
  return categoriaSeo(valor)?.slug ?? normalizar(valor || '');
}
