'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import Estrellita from '@/app/componentes/Estrellita';
import { titulos } from '@/app/componentes/tienda';

export interface Slide {
  titulo: string;
  texto: string;
  cta: string;
  href: string;
  imagen?: string;
}

const Flecha = ({ dir }: { dir: 'izq' | 'der' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={dir === 'izq' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
  </svg>
);

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);
  const n = slides.length;

  // Autoplay: se pausa con el mouse encima y se desactiva si la persona prefiere menos movimiento
  useEffect(() => {
    if (pausa || n < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setActual((v) => (v + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [pausa, n, actual]);

  const ir = (delta: number) => setActual((v) => (v + delta + n) % n);

  const botonFlecha =
    'flex h-11 w-11 items-center justify-center rounded-full bg-papel text-ciruela transition-colors hover:bg-ciruela hover:text-papel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta';

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Destacados"
      className="relative overflow-hidden bg-rosa"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
        style={{ transform: `translateX(-${actual * 100}%)` }}
      >
        {slides.map((s, i) => (
          <article
            key={s.titulo}
            aria-hidden={i !== actual}
            className="relative w-full shrink-0 text-ciruela"
          >
            <div className="mx-auto grid min-h-[560px] w-full max-w-[1600px] items-center gap-6 px-[5%] pb-24 pt-8 md:min-h-[600px] md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:pb-16 md:pt-10">
              {/* Foto en marco photocard (en celular va arriba) */}
              <div className="relative order-first mx-auto w-[58%] max-w-[300px] md:order-last md:w-[min(100%,380px)] md:max-w-none">
                <Estrellita size={44} className="titilar absolute -left-6 top-6 z-10 text-magenta md:-left-12 md:size-[64px]" />
                <Estrellita size={22} className="titilar absolute -right-4 bottom-16 z-10 text-magenta [animation-delay:1.2s] md:-right-10" />
                <div className="holo -rotate-3 rounded-[26px] p-[10px] shadow-[0_18px_40px_-16px_rgba(58,11,43,0.55)] transition-transform duration-500 md:p-[12px] md:hover:rotate-0">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-suave">
                    <span className="absolute left-1/2 top-3 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-rosa ring-2 ring-papel" aria-hidden />
                    {s.imagen ? (
                      <Image
                        src={s.imagen}
                        alt={`${s.titulo}: peluches, photocards, pulseras y más kpop en Tucumán`}
                        fill
                        sizes="(min-width: 768px) 380px, 60vw"
                        quality={85}
                        priority={i === 0}
                        draggable={false}
                        className="object-cover"
                      />
                    ) : (
                      <Image src="/logo.png" alt="K.1000.A (K1000A) logo" fill sizes="380px" className="object-contain p-6" />
                    )}
                  </div>
                </div>
              </div>

              <div className="relative z-10 max-w-[560px] text-center md:text-left">
                <h2 className={`${titulos.className} mb-4 text-[32px] font-extrabold leading-[1.08] tracking-[-0.02em] text-ciruela md:text-[56px]`}>
                  {s.titulo}
                </h2>
                <p className="mx-auto mb-7 max-w-[420px] text-[16px] leading-relaxed text-ciruela-suave md:mx-0 md:text-[18px]">
                  {s.texto}
                </p>
                <Link
                  href={s.href}
                  tabIndex={i === actual ? 0 : -1}
                  className="group/cta inline-flex h-12 items-center gap-3 rounded-full bg-magenta px-8 text-[15px] font-bold text-white no-underline transition-colors hover:bg-ciruela focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ciruela"
                >
                  {s.cta}
                  <svg className="transition-transform group-hover/cta:translate-x-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {n > 1 && (
        <>
          {/* Puntos de posición */}
          <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2 md:left-[5%] md:translate-x-0">
            {slides.map((s, i) => (
              <button
                key={s.titulo}
                type="button"
                onClick={() => setActual(i)}
                aria-label={`Ir a: ${s.titulo}`}
                aria-current={i === actual}
                className="group/barra flex h-6 items-center"
              >
                <span className={`block h-[10px] rounded-full transition-all duration-500 ${i === actual ? 'w-8 bg-magenta' : 'w-[10px] bg-magenta/30 group-hover/barra:bg-magenta/60'}`} />
              </button>
            ))}
          </div>

          {/* Flechas */}
          <div className="absolute bottom-4 right-[4%] z-20 flex gap-2 md:bottom-5 md:right-[5%]">
            <button type="button" onClick={() => ir(-1)} className={botonFlecha} aria-label="Anterior">
              <Flecha dir="izq" />
            </button>
            <button type="button" onClick={() => ir(1)} className={botonFlecha} aria-label="Siguiente">
              <Flecha dir="der" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
