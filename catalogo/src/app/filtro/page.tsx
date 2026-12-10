import type { Metadata } from 'next';

import PaginaFiltro, { filtrosDe, metadataFiltro } from './PaginaFiltro';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const sel = filtrosDe(primero(sp.genero), primero(sp.categoria));
  const esVariante = Boolean(primero(sp.buscar) || primero(sp.min) || primero(sp.max) || primero(sp.orden));
  return metadataFiltro(sel, esVariante);
}

export default function FiltroPage() {
  return <PaginaFiltro />;
}
