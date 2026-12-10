/**
 * URLs limpias para el catálogo (sin parámetros):
 *   /mujer · /hombre · /categoria/pantalones · /mujer/pantalones
 * Los filtros extra (precio, orden, búsqueda) siguen yendo como parámetros en /filtro.
 */
const GENEROS_CON_RUTA = ['mujer', 'hombre'];

export function urlFiltro({ genero = '', categoria = '' }: { genero?: string; categoria?: string } = {}): string {
  const cat = categoria ? encodeURIComponent(categoria) : '';
  if (GENEROS_CON_RUTA.includes(genero)) return cat ? `/${genero}/${cat}` : `/${genero}`;
  if (genero) {
    const qs = new URLSearchParams({ genero });
    if (categoria) qs.set('categoria', categoria);
    return `/filtro?${qs.toString()}`;
  }
  return cat ? `/categoria/${cat}` : '/filtro';
}
