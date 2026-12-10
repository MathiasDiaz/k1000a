import type { Metadata } from 'next';

import PaginaFiltro, { metadataFiltro } from '@/app/filtro/PaginaFiltro';

export const generateMetadata = (): Promise<Metadata> => metadataFiltro({ genero: 'hombre', categoria: '' });

export default function Pagina() {
  return <PaginaFiltro base={{ genero: 'hombre' }} />;
}
