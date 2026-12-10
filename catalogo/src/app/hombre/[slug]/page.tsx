import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import PaginaFiltro, { decodificar, filtrosDe, metadataFiltro } from '@/app/filtro/PaginaFiltro';

type Props = { params: Promise<{ slug: string }> };

async function categoriaDe({ params }: Props) {
  const { categoria } = filtrosDe('', decodificar((await params).slug));
  if (!categoria) notFound();
  return categoria;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFiltro({ genero: 'hombre', categoria: await categoriaDe(props) });
}

export default async function Pagina(props: Props) {
  return <PaginaFiltro base={{ genero: 'hombre', categoria: await categoriaDe(props) }} />;
}
