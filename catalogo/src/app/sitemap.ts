import type { MetadataRoute } from 'next';
import { obtenerCatalogo } from '@/lib/productos';
import { slugCanonico } from '@/lib/categorias';
import { urlFiltro } from '@/lib/rutas';
import { SITE_URL } from '@/lib/sitio';

// Se arma en cada pedido: así nunca queda guardada una versión vacía si la base de datos falló durante el deploy.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fijas: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/filtro`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/quienes-somos`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  // Si la base no responde, el sitemap igual sale con las páginas fijas.
  let productos: Awaited<ReturnType<typeof obtenerCatalogo>> = [];
  try {
    productos = await obtenerCatalogo();
  } catch (e) {
    console.error('[sitemap] no se pudo leer el catálogo', e);
    return fijas;
  }

  const categorias = new Set(productos.map((p) => slugCanonico(p.categoria)).filter(Boolean));

  return [
    ...fijas,
    ...[...categorias].map((c) => ({
      url: `${SITE_URL}${urlFiltro({ categoria: c })}`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
    ...productos.map((p) => ({
      url: `${SITE_URL}/filtro/${p.id_producto}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
      ...(p.imagenes.length ? { images: p.imagenes.slice(0, 5).map((i) => i.url) } : {}),
    })),
  ];
}
