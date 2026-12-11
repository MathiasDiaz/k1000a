'use client';

import { useState, useMemo, useEffect } from 'react';
import type { FormEvent, ReactNode } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';

import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import { titulos } from '@/app/componentes/tienda';
import { formatearPrecioARS, normalizar, precioFinal } from '@/lib/formato';
import { MOSTRAR_FILTRO_GENERO } from '@/lib/sitio';
import type { ProductoPublico as Productos } from '@/lib/tipos';

const POR_PAGINA = 12;
const MAX_BUSQUEDA = 80;
const MAX_PRECIO = 100_000_000;
const ORDENES = ['menor', 'mayor', 'az'];

const GENEROS = [
  { valor: 'mujer', etiqueta: 'Mujer' },
  { valor: 'hombre', etiqueta: 'Hombre' },
  { valor: 'ambos', etiqueta: 'Unisex' }, // el filtro sigue funcionando; se muestra solo si MOSTRAR_FILTRO_GENERO es true
];

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta';

/* ---------- Utilidades ---------- */

// "pantalones" coincide con "pantalon", "tops" con "top", etc.
const coincide = (a: string, b: string) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));

interface Filtros {
  genero: string;
  categoria: string;
  buscar: string;
  min: number | null;
  max: number | null;
}

// Acepta solo números finitos entre 0 y MAX_PRECIO; cualquier otra cosa se ignora.
function numeroValido(v: string | null): string {
  if (v === null || v.trim() === '') return '';
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= MAX_PRECIO ? String(Math.floor(n)) : '';
}

function filtrar(lista: Productos[], f: Filtros, sinCategoria = false) {
  return lista.filter((p) => {
    if (f.buscar && !normalizar(p.nombre || '').includes(normalizar(f.buscar))) return false;

    if (!sinCategoria && f.categoria && !coincide(normalizar(p.categoria || ''), normalizar(f.categoria))) {
      return false;
    }

    if (f.genero) {
      const g = normalizar(p.genero || '');
      if (f.genero === 'hombre' && g !== 'hombre' && g !== 'unisex') return false;
      if (f.genero === 'mujer' && g !== 'mujer' && g !== 'unisex') return false;
      if (f.genero === 'ambos' && g !== 'unisex') return false;
    }

    const precio = precioFinal(p);
    if (f.min !== null && precio < f.min) return false;
    if (f.max !== null && precio > f.max) return false;
    return true;
  });
}

/* ---------- Piezas de interfaz ---------- */

function Acordeon({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [abierto, setAbierto] = useState(true);
  return (
    <div className="border-b border-linea">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className={`flex w-full items-center justify-between py-4 text-[15px] font-bold ${foco}`}
      >
        {titulo}
        <svg className={`transition-transform ${abierto ? 'rotate-180' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {abierto && <div className="pb-5">{children}</div>}
    </div>
  );
}

function Opcion({
  activo,
  onClick,
  children,
  extra,
}: {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
  extra?: number;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={activo}
      onClick={onClick}
      className={`group flex w-full items-center gap-3 py-1.5 text-left text-[14px] ${foco}`}
    >
      <span
        className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-md border transition-colors ${
          activo ? 'border-magenta bg-magenta text-white' : 'border-borde group-hover:border-magenta'
        }`}
      >
        {activo && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12l5 5 9-10" />
          </svg>
        )}
      </span>
      <span className={`flex-1 capitalize ${activo ? 'font-bold' : ''}`}>{children}</span>
      {extra !== undefined && <span className="text-[12px] text-apagado">{extra}</span>}
    </button>
  );
}

/* ---------- Contenido principal ---------- */

export default function FiltroCliente({
  productos,
  base,
  intro,
  tituloSeo,
}: {
  productos: Productos[];
  /** Título <h1> optimizado para buscadores; solo se usa mientras se muestra la categoría base sin otros filtros. */
  tituloSeo?: string;
  /** Texto breve de la página de categoría (solo en rutas limpias). */
  intro?: string;
  /** Filtro que viene de la ruta limpia (/mujer, /categoria/tops…). Los parámetros de la URL tienen prioridad. */
  base?: { genero?: string; categoria?: string };
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // La URL es la fuente de verdad: los filtros se pueden compartir, funcionan con el botón
  // "atrás" y reaccionan cuando se navega desde el menú (ej. de Mujer a Hombre).
  const generoCrudo = (searchParams.get('genero') || base?.genero || '').toLowerCase();
  const generoUrl = generoCrudo === 'unisex' ? 'ambos' : ['mujer', 'hombre', 'ambos'].includes(generoCrudo) ? generoCrudo : '';
  const categoriaUrl = (searchParams.get('categoria') || base?.categoria || '').slice(0, 40);
  const buscarUrl = (searchParams.get('buscar') || '').slice(0, MAX_BUSQUEDA);
  const minUrl = numeroValido(searchParams.get('min'));
  const maxUrl = numeroValido(searchParams.get('max'));
  const ordenCrudo = searchParams.get('orden') || '';
  const orden = ORDENES.includes(ordenCrudo) ? ordenCrudo : '';
  const claveUrl = searchParams.toString();

  const f: Filtros = useMemo(
    () => ({
      genero: generoUrl,
      categoria: categoriaUrl,
      buscar: buscarUrl,
      min: minUrl !== '' ? Number(minUrl) : null,
      max: maxUrl !== '' ? Number(maxUrl) : null,
    }),
    [generoUrl, categoriaUrl, buscarUrl, minUrl, maxUrl]
  );

  const [panelAbierto, setPanelAbierto] = useState(false);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [inputMin, setInputMin] = useState(minUrl);
  const [inputMax, setInputMax] = useState(maxUrl);

  // Cuando cambian los filtros: se vuelve a la primera tanda y se sincronizan los inputs de precio
  useEffect(() => {
    setVisibles(POR_PAGINA);
    setInputMin(minUrl);
    setInputMax(maxUrl);
  }, [claveUrl, minUrl, maxUrl]);

  // Panel móvil: bloquea el scroll del fondo y cierra con Escape
  useEffect(() => {
    if (!panelAbierto) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanelAbierto(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previo;
      window.removeEventListener('keydown', onKey);
    };
  }, [panelAbierto]);

  function actualizar(cambios: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    // Desde una ruta limpia, la selección de la ruta pasa a parámetros para poder combinarla con otros filtros
    if (base?.genero && !params.has('genero')) params.set('genero', base.genero);
    if (base?.categoria && !params.has('categoria')) params.set('categoria', base.categoria);
    Object.entries(cambios).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
    const qs = params.toString();
    router.replace(qs ? `/filtro?${qs}` : '/filtro', { scroll: false });
  }

  function aplicarPrecio(e: FormEvent) {
    e.preventDefault();
    const acotar = (v: string) => (v !== '' && Number.isFinite(Number(v)) ? Math.min(MAX_PRECIO, Math.max(0, Number(v))) : null);
    let min = acotar(inputMin);
    let max = acotar(inputMax);
    if (min !== null && max !== null && min > max) [min, max] = [max, min]; // si están al revés, se intercambian
    actualizar({ min: min !== null ? String(min) : '', max: max !== null ? String(max) : '' });
  }

  const limpiarFiltros = () => router.replace('/filtro', { scroll: false });

  const productosFiltrados = useMemo(() => {
    const resultado = filtrar(productos, f);
    if (orden === 'menor') resultado.sort((a, b) => precioFinal(a) - precioFinal(b));
    else if (orden === 'mayor') resultado.sort((a, b) => precioFinal(b) - precioFinal(a));
    else if (orden === 'az') resultado.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
    return resultado;
  }, [productos, f, orden]);

  // Categorías tomadas de los productos reales, con cuántos hay según los demás filtros
  const categorias = useMemo(() => {
    const mapa = new Map<string, { etiqueta: string; n: number }>();
    productos.forEach((p) => {
      const c = (p.categoria || '').trim();
      const k = normalizar(c);
      if (k && !mapa.has(k)) mapa.set(k, { etiqueta: c, n: 0 });
    });
    filtrar(productos, f, true).forEach((p) => {
      const item = mapa.get(normalizar(p.categoria || ''));
      if (item) item.n++;
    });
    const activa = normalizar(f.categoria);
    return [...mapa.entries()]
      .map(([clave, v]) => ({ clave, ...v }))
      .filter((c) => c.n > 0 || coincide(c.clave, activa))
      .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta));
  }, [productos, f]);

  /* ----- Textos y chips ----- */
  const etiquetaGenero = GENEROS.find((g) => g.valor === f.genero)?.etiqueta || '';
  const etiquetaCategoria =
    categorias.find((c) => coincide(c.clave, normalizar(f.categoria)))?.etiqueta || f.categoria;

  const usaTituloSeo =
    !!tituloSeo && !f.buscar && !f.genero && !!base?.categoria && coincide(normalizar(f.categoria), normalizar(base.categoria));

  const titulo = f.buscar
    ? `Resultados para “${f.buscar}”`
    : usaTituloSeo
      ? tituloSeo
      : [etiquetaGenero, etiquetaCategoria].filter(Boolean).join(' · ') || 'Todos los productos';

  const chips: { texto: string; quitar: () => void }[] = [];
  if (f.buscar) chips.push({ texto: `Búsqueda: ${f.buscar}`, quitar: () => actualizar({ buscar: '' }) });
  if (f.genero) chips.push({ texto: etiquetaGenero, quitar: () => actualizar({ genero: '' }) });
  if (f.categoria) chips.push({ texto: etiquetaCategoria, quitar: () => actualizar({ categoria: '' }) });
  if (f.min !== null || f.max !== null) {
    const texto =
      f.min !== null && f.max !== null
        ? `${formatearPrecioARS(f.min)} – ${formatearPrecioARS(f.max)}`
        : f.min !== null
        ? `Desde ${formatearPrecioARS(f.min)}`
        : `Hasta ${formatearPrecioARS(f.max as number)}`;
    chips.push({ texto, quitar: () => actualizar({ min: '', max: '' }) });
  }

  /* ----- Panel de filtros (se usa en escritorio y en el panel móvil) ----- */
  const panelFiltros = (
    <>
      {MOSTRAR_FILTRO_GENERO && (
        <Acordeon titulo="Género">
          {GENEROS.map((g) => (
            <Opcion
              key={g.valor}
              activo={f.genero === g.valor}
              onClick={() => actualizar({ genero: f.genero === g.valor ? '' : g.valor })}
            >
              {g.etiqueta}
            </Opcion>
          ))}
        </Acordeon>
      )}

      {categorias.length > 0 && (
        <Acordeon titulo="Categoría">
          {categorias.map((c) => {
            const activo = coincide(c.clave, normalizar(f.categoria));
            return (
              <Opcion
                key={c.clave}
                activo={activo}
                extra={c.n}
                onClick={() => actualizar({ categoria: activo ? '' : c.clave })}
              >
                {c.etiqueta}
              </Opcion>
            );
          })}
        </Acordeon>
      )}

      <Acordeon titulo="Precio">
        <form onSubmit={aplicarPrecio} className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1000"
              placeholder="Mínimo"
              aria-label="Precio mínimo"
              value={inputMin}
              onChange={(e) => setInputMin(e.target.value)}
              className="h-11 w-full rounded-full border border-borde bg-white px-4 text-[14px] outline-none transition-colors focus:border-magenta"
            />
            <span className="text-apagado">–</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1000"
              placeholder="Máximo"
              aria-label="Precio máximo"
              value={inputMax}
              onChange={(e) => setInputMax(e.target.value)}
              className="h-11 w-full rounded-full border border-borde bg-white px-4 text-[14px] outline-none transition-colors focus:border-magenta"
            />
          </div>
          <button
            type="submit"
            className={`h-11 rounded-full border border-magenta text-[13px] font-bold text-magenta transition-colors hover:bg-magenta hover:text-white ${foco}`}
          >
            Aplicar precio
          </button>
        </form>
      </Acordeon>

      {chips.length > 0 && (
        <button
          type="button"
          onClick={limpiarFiltros}
          className={`mt-5 text-[13px] font-bold underline underline-offset-[5px] ${foco}`}
        >
          Limpiar todos los filtros
        </button>
      )}
    </>
  );

  return (
    <main id="contenido" className="min-h-screen bg-papel text-ciruela">
      <section className="mx-auto w-full max-w-[1600px] px-[5%] pb-24 pt-6 md:pb-20 md:pt-8">
        {/* Ruta */}
        <nav aria-label="Ruta" className="mb-4 text-[13px] text-apagado">
          <Link href="/" className="hover:text-ciruela hover:underline">Inicio</Link>
          <span className="mx-2">/</span>
          <span className="text-ciruela">Catálogo</span>
        </nav>

        {/* Título + orden */}
        <header className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className={`${titulos.className} text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] md:text-[38px]`}>
              {titulo}
            </h1>
            <p className="mt-2 text-[14px] text-apagado">
              {productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto' : 'productos'}
            </p>
            {intro && !f.buscar && (
              <p className="mt-3 max-w-[640px] text-[14px] leading-relaxed text-ciruela-suave">{intro}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPanelAbierto(true)}
              className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-magenta px-5 text-[13px] font-bold text-magenta transition-colors hover:bg-magenta hover:text-white lg:hidden ${foco}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="8" cy="17" r="2" />
              </svg>
              Filtros{chips.length > 0 && ` (${chips.length})`}
            </button>

            <label className="flex flex-1 items-center md:flex-none">
              <span className="sr-only">Ordenar por</span>
              <select
                value={orden}
                onChange={(e) => actualizar({ orden: e.target.value })}
                className={`h-11 w-full cursor-pointer rounded-full border border-magenta bg-white px-4 text-[13px] font-bold text-magenta outline-none md:w-[220px] ${foco}`}
              >
                <option value="">Ordenar por</option>
                <option value="menor">Menor precio</option>
                <option value="mayor">Mayor precio</option>
                <option value="az">Alfabético (A–Z)</option>
              </select>
            </label>
          </div>
        </header>

        {/* Filtros activos */}
        {chips.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button
                key={c.texto}
                type="button"
                onClick={c.quitar}
                aria-label={`Quitar filtro ${c.texto}`}
                className={`flex items-center gap-2 rounded-full bg-rosa/50 px-4 py-2 text-[13px] font-semibold capitalize transition-colors hover:bg-magenta hover:text-white ${foco}`}
              >
                {c.texto}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            ))}
            <button type="button" onClick={limpiarFiltros} className={`ml-1 text-[13px] font-bold underline underline-offset-[5px] ${foco}`}>
              Limpiar todo
            </button>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-10">
          {/* Filtros en escritorio */}
          <aside className="hidden border-t border-linea lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            {panelFiltros}
          </aside>

          {/* Resultados */}
          <div>
            {productosFiltrados.length === 0 && (
              <div className="py-16 text-center">
                <p className={`${titulos.className} mb-2 text-[22px] font-extrabold tracking-[-0.02em]`}>Sin resultados</p>
                <p className="mb-5 text-apagado">No encontramos productos con estos criterios.</p>
                <button
                  onClick={limpiarFiltros}
                  className={`h-12 rounded-full bg-magenta px-8 text-[14px] font-bold text-white transition-colors hover:bg-ciruela ${foco}`}
                >
                  Reiniciar filtros
                </button>
              </div>
            )}

            {productosFiltrados.length > 0 && (
              <>
                <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-10 xl:grid-cols-4">
                  {productosFiltrados.slice(0, visibles).map((prod, index) => (
                    <TarjetaProducto key={prod.id_producto || index} producto={prod} />
                  ))}
                </div>

                {visibles < productosFiltrados.length && (
                  <div className="mt-12 text-center">
                    <p className="mb-3 text-[13px] text-apagado">
                      Mostrando {Math.min(visibles, productosFiltrados.length)} de {productosFiltrados.length}
                    </p>
                    <button
                      onClick={() => setVisibles((v) => v + POR_PAGINA)}
                      className={`h-12 rounded-full border border-magenta px-10 text-[14px] font-bold text-magenta transition-colors hover:bg-magenta hover:text-white ${foco}`}
                    >
                      Ver más
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Panel de filtros en celular */}
      {panelAbierto && (
        <div className="fixed inset-0 z-[200] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <div className="absolute inset-0 bg-ciruela/60" onClick={() => setPanelAbierto(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[90%] max-w-[400px] flex-col bg-papel shadow-2xl">
            <div className="flex items-center justify-between border-b border-linea px-5 py-4">
              <h2 className={`${titulos.className} text-[20px] font-extrabold leading-[1.1] tracking-[-0.02em]`}>Filtros</h2>
              <button
                type="button"
                onClick={() => setPanelAbierto(false)}
                aria-label="Cerrar filtros"
                className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-rosa/50 ${foco}`}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5">{panelFiltros}</div>

            <div className="border-t border-linea p-4">
              <button
                type="button"
                onClick={() => setPanelAbierto(false)}
                className={`h-12 w-full rounded-full bg-magenta text-[14px] font-bold text-white transition-colors hover:bg-ciruela ${foco}`}
              >
                Ver {productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto' : 'productos'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
