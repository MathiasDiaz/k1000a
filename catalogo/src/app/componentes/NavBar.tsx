"use client";

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { titulos, WHATSAPP_URL } from '@/app/componentes/tienda';
import Estrellita from '@/app/componentes/Estrellita';
import { leerCarrito, totalUnidades } from '@/lib/carrito';
import { urlFiltro } from '@/lib/rutas';
import { NOMBRE_SITIO, REDES } from '@/lib/sitio';

const LINKS = [
  { nombre: 'Inicio', href: '/' },
  { nombre: 'Peluches', href: urlFiltro({ categoria: 'peluches' }) },
  { nombre: 'Llaveros', href: urlFiltro({ categoria: 'llaveros' }) },
  { nombre: 'Stickers', href: urlFiltro({ categoria: 'stickers' }) },
  { nombre: 'Pulseras', href: urlFiltro({ categoria: 'pulseras' }) },
  { nombre: 'Photocards', href: urlFiltro({ categoria: 'photocards' }) },
  { nombre: 'Quiénes somos', href: '/quienes-somos' },
];

function Icono({ children, size = 22 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

const IconoBuscar = () => (
  <Icono>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.35-4.35" />
  </Icono>
);
const IconoCarrito = () => (
  <Icono>
    <path d="M6 7h12l-1 13H7L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </Icono>
);
const IconoInstagram = () => (
  <Icono>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </Icono>
);
const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta';

export default function Navbar() {
  const [cantidadTotal, setCantidadTotal] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [termino, setTermino] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    function calcularCantidad() {
      setCantidadTotal(totalUnidades(leerCarrito()));
    }

    calcularCantidad();
    window.addEventListener('carritoActualizado', calcularCantidad);
    window.addEventListener('storage', calcularCantidad);
    return () => {
      window.removeEventListener('carritoActualizado', calcularCantidad);
      window.removeEventListener('storage', calcularCantidad);
    };
  }, []);

  useEffect(() => {
    if (!buscando) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setBuscando(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buscando]);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const q = termino.trim().slice(0, 80);
    if (!q) return;
    setBuscando(false);
    router.push(`/filtro?buscar=${encodeURIComponent(q)}`);
  }

  const botonIcono = `relative inline-flex h-11 w-10 items-center md:w-11 justify-center rounded-full text-ciruela transition-colors hover:bg-rosa/60 ${foco}`;

  const Badge = ({ className }: { className: string }) =>
    cantidadTotal > 0 ? (
      <span className={`absolute flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-magenta bg-white px-1 text-[10px] font-bold text-magenta ${className}`}>
        {cantidadTotal}
      </span>
    ) : null;

  const claseLink = `block rounded-full px-3.5 py-2 text-[14px] font-bold no-underline transition-colors ${foco}`;

  return (
    <>
      {/* NAVEGACIÓN PRINCIPAL */}
      <header className="sticky top-0 z-[100] border-b border-linea bg-papel/95 text-ciruela backdrop-blur">
        <nav aria-label="Principal" className="mx-auto flex min-h-[72px] w-full max-w-[1600px] items-center justify-between gap-2 px-[5%] md:gap-4">
          <Link href="/" className={`${titulos.className} flex items-center gap-2 text-[22px] font-extrabold leading-none tracking-[-0.03em] text-magenta no-underline md:text-[24px] ${foco}`}>
            <Estrellita size={14} className="text-magenta" />
            {NOMBRE_SITIO}
          </Link>

          <div className="hidden flex-1 items-center justify-center gap-0.5 lg:flex">
            {LINKS.map((l) => {
              const activo = l.href === '/' ? pathname === '/' : pathname === l.href || pathname.startsWith(`${l.href}/`);
              const estado = activo ? 'bg-magenta text-white' : 'hover:bg-rosa/60';
              return (
                <Link key={l.nombre} href={l.href} aria-current={activo ? 'page' : undefined} className={`${claseLink} ${estado}`}>
                  {l.nombre}
                </Link>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className={botonIcono}>
              <IconoInstagram />
              <span className="sr-only">Instagram de K.1000.A (se abre en una pestaña nueva)</span>
            </a>
            <button type="button" onClick={() => setBuscando((v) => !v)} className={botonIcono} aria-label="Buscar productos" aria-expanded={buscando}>
              <IconoBuscar />
            </button>
          
            <Link
              href="/carrito"
              className={`relative ml-1 inline-flex h-11 w-10 items-center justify-center rounded-full md:w-11 bg-magenta text-white no-underline transition-colors hover:bg-ciruela ${foco}`}
            >
              <IconoCarrito />
              <span className="sr-only">Carrito de compras{cantidadTotal > 0 ? `, ${cantidadTotal} productos` : ''}</span>
              <Badge className="-right-1 -top-1" />
            </Link>
          </div>
        </nav>

        {/* Categorías en celular y tablet: fila con scroll */}
        <div className="flex gap-2 overflow-x-auto px-[5%] pb-3 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
          {LINKS.slice(1).map((l) => {
            const activo = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.nombre}
                href={l.href}
                aria-current={activo ? 'page' : undefined}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-[13px] font-bold no-underline transition-colors ${foco} ${activo ? 'border-magenta bg-magenta text-white' : 'border-borde bg-white text-ciruela hover:bg-rosa/60'}`}
              >
                {l.nombre}
              </Link>
            );
          })}
        </div>

        {/* PANEL DE BÚSQUEDA */}
        {buscando && (
          <div className="border-t border-linea bg-papel">
            <form onSubmit={buscar} className="mx-auto flex w-full max-w-[1600px] items-center gap-3 px-[5%] py-3">
              <input
                ref={inputRef}
                type="search"
                maxLength={80}
                value={termino}
                onChange={(e) => setTermino(e.target.value)}
                placeholder="Buscá peluches, llaveros, photocards…"
                aria-label="Buscar productos"
                className="h-12 flex-1 rounded-full border border-borde bg-white px-6 text-[15px] outline-none transition-colors focus:border-magenta"
              />
              <button type="submit" className={`h-12 rounded-full bg-magenta px-8 text-[14px] font-bold text-white transition-colors hover:bg-ciruela ${foco}`}>
                Buscar
              </button>
            </form>
          </div>
        )}
      </header>

      {/* BOTÓN FLOTANTE DE WHATSAPP (todas las páginas) */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`fixed bottom-4 right-4 z-[90] inline-flex h-14 w-14 items-center justify-center rounded-full bg-wsp text-white shadow-lg transition-transform hover:scale-105 md:bottom-6 md:right-6 ${foco}`}
      >
        <Icono size={26}>
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </Icono>
        <span className="sr-only">Consultar por WhatsApp</span>
      </a>
    </>
  );
}