import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import JsonLd from '@/app/componentes/JsonLd';
import { obtenerProducto, obtenerRelacionados, obtenerVariantes } from '@/lib/productos';
import { formatearPrecioARS, normalizar, precioFinal, resumir } from '@/lib/formato';
import { urlFiltro } from '@/lib/rutas';
import { NOMBRE_SITIO, OG_BASE, SITE_URL } from '@/lib/sitio';
import type { ProductoPublico } from '@/lib/tipos';
import ProductoDetalle from './ProductoDetalle';

// Se genera en el servidor y se refresca cada 60 segundos (stock y precios al día).
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

// Solo enteros positivos de hasta 9 dígitos: cualquier otra cosa en la URL es un 404 directo.
const leerId = (valor: string) => (/^\d{1,9}$/.test(valor) ? Number(valor) : null);

function descripcionDe(p: ProductoPublico) {
  const precio = formatearPrecioARS(precioFinal(p));
  const base = p.descripcion || `${p.nombre}${p.categoria ? ` (${p.categoria})` : ''} en ${NOMBRE_SITIO}.`;
  return resumir(`${base} Precio ${precio}. Retiro en Tucumán, sin envíos.`, 158);
}

/** "Peluche Jimin en Tucumán" · si el nombre no dice qué es, se agrega la categoría: "Jimin (Peluches) en Tucumán". */
function tituloDe(p: ProductoPublico) {
  const cat = p.categoria;
  const raiz = normalizar(cat).replace(/s$/, '');
  const yaLaIncluye = !cat || normalizar(p.nombre).includes(raiz);
  return `${p.nombre}${yaLaIncluye ? '' : ` (${cat})`} en Tucumán`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const n = leerId(id);
  const producto = n ? await obtenerProducto(n) : null;
  if (!producto) return { title: 'Producto no encontrado' };

  const descripcion = descripcionDe(producto);
  const imagen = producto.imagenes[0]?.url;
  const url = `/filtro/${producto.id_producto}`;

  return {
    title: tituloDe(producto),
    description: descripcion,
    alternates: { canonical: url },
    openGraph: {
      ...OG_BASE,
      title: tituloDe(producto),
      description: descripcion,
      url,
      ...(imagen ? { images: [{ url: imagen, alt: producto.nombre }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: tituloDe(producto),
      description: descripcion,
      ...(imagen ? { images: [imagen] } : {}),
    },
  };
}

export default async function ProductoPage({ params }: Props) {
  const { id } = await params;
  const n = leerId(id);
  if (!n) notFound();

  const producto = await obtenerProducto(n);
  if (!producto) notFound();

  const [variantes, relacionados] = await Promise.all([
    obtenerVariantes(n),
    producto.categoria ? obtenerRelacionados(producto.categoria, n) : Promise.resolve([]),
  ]);

  const urlProducto = `${SITE_URL}/filtro/${producto.id_producto}`;
  const hayStock = variantes.some((v) => v.stock > 0);
  const unicos = (valores: string[]) => [...new Set(valores.map((v) => v.trim()).filter(Boolean))];
  const colores = unicos(variantes.map((v) => v.color));
  const talles = unicos(variantes.map((v) => v.talle));

  const datosEstructurados = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${urlProducto}#producto`,
      name: producto.nombre,
      description: producto.descripcion || descripcionDe(producto),
      sku: String(producto.id_producto),
      url: urlProducto,
      ...(producto.imagenes.length ? { image: producto.imagenes.map((i) => i.url) } : {}),
      ...(producto.categoria ? { category: producto.categoria } : {}),
      ...(producto.material ? { material: producto.material } : {}),
      brand: { '@type': 'Brand', name: NOMBRE_SITIO },
      ...(colores.length ? { color: colores } : {}),
      ...(talles.length ? { size: talles } : {}),
      offers: {
        '@type': 'Offer',
        url: urlProducto,
        priceCurrency: 'ARS',
        price: precioFinal(producto).toFixed(2),
        availability: hayStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: NOMBRE_SITIO },
        // La tienda no hace envíos: se retira en persona (Google lo usa para mostrar la oferta correctamente)
        shippingDetails: { '@type': 'OfferShippingDetails', doesNotShip: true },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
        ...(producto.categoria
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: producto.categoria,
                item: `${SITE_URL}${urlFiltro({ categoria: normalizar(producto.categoria) })}`,
              },
            ]
          : []),
        { '@type': 'ListItem', position: producto.categoria ? 3 : 2, name: producto.nombre, item: urlProducto },
      ],
    },
  ];

  return (
    <>
      <JsonLd datos={datosEstructurados} />
      <ProductoDetalle producto={producto} variantes={variantes} relacionados={relacionados} />
    </>
  );
}
