'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef } from 'react';
import { titulos } from '@/app/componentes/tienda';

export interface CategoriaItem {
  nombre: string;
  href: string;
  imagen?: string;
}

export default function CategoriasCarrusel({ items }: { items: CategoriaItem[] }) {
  const pista = useRef<HTMLDivElement>(null);

  const mover = (dir: number) =>
    pista.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });

  const flecha =
    'absolute top-[52px] z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-papel text-ciruela shadow-md transition-colors hover:bg-magenta hover:text-white md:flex md:top-[62px]';

  return (
    <section aria-label="Categorías" className="relative">
      <button type="button" onClick={() => mover(-1)} className={`${flecha} -left-3`} aria-label="Categorías anteriores">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button type="button" onClick={() => mover(1)} className={`${flecha} -right-3`} aria-label="Categorías siguientes">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <div
        ref={pista}
        className="-mx-[5%] flex snap-x gap-5 overflow-x-auto px-[5%] pb-2 [scrollbar-width:none] md:mx-0 md:justify-center md:gap-9 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((c) => (
          <Link
            key={c.nombre}
            href={c.href}
            className="group flex w-[104px] shrink-0 snap-start flex-col items-center gap-3 text-ciruela no-underline md:w-[124px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta"
          >
            {/* Foto con borde blanco grueso, como un sticker recortado */}
            <span className="relative block h-[104px] w-[104px] overflow-hidden rounded-full border-[5px] border-white bg-rosa shadow-[0_6px_14px_-6px_rgba(58,11,43,0.45)] ring-2 ring-transparent ring-offset-2 ring-offset-papel transition-all duration-300 group-hover:-rotate-6 group-hover:ring-magenta md:h-[124px] md:w-[124px]">
              {c.imagen ? (
                <Image
                  src={c.imagen}
                  alt={`${c.nombre} kpop en Tucumán`}
                  fill
                  sizes="124px"
                  draggable={false}
                  className="object-cover"
                />
              ) : (
                <span className={`${titulos.className} flex h-full w-full items-center justify-center bg-rosa text-[34px] font-extrabold text-magenta`}>
                  {c.nombre.charAt(0)}
                </span>
              )}
            </span>
            <span className="text-center text-[15px] font-bold">{c.nombre}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
