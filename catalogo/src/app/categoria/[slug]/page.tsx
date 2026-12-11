import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { categoriaSeo } from '@/lib/categorias';
import { urlFiltro } from '@/lib/rutas';
import PaginaFiltro, { decodificar, filtrosDe, metadataFiltro } from '@/app/filtro/PaginaFiltro';

type Props = { params: Promise<{ slug: string }> };

async function categoriaDe({ params }: Props) {
  const { categoria } = filtrosDe('', decodificar((await params).slug));
  if (!categoria) notFound();
  // /categoria/peluche → /categoria/peluches: una sola URL por categoría, sin contenido duplicado.
  const seo = categoriaSeo(categoria);
  if (seo && seo.slug !== categoria) permanentRedirect(urlFiltro({ categoria: seo.slug }));
  return categoria;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFiltro({ genero: '', categoria: await categoriaDe(props) });
}

export default async function Pagina(props: Props) {
  return <PaginaFiltro base={{ categoria: await categoriaDe(props) }} />;
}
