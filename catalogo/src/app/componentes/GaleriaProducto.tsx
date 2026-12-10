'use client';

import Image from 'next/image';
import { useMemo, useRef, useState } from 'react';
import type { ProductoPublico } from '@/lib/tipos';

export default function GaleriaProducto({ producto }: { producto: ProductoPublico }) {
  const imagenes = useMemo<string[]>(() => {
    const urls = producto.imagenes.map((img) => img.url);
    return urls.length ? urls : ['/placeholder.webp'];
  }, [producto]);

  const [actual, setActual] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const inicioX = useRef<number | null>(null);
  const n = imagenes.length;

  const ir = (d: number) => setActual((v) => (v + d + n) % n);

  // El zoom sigue al mouse (solo con mouse: en pantallas táctiles no se activa)
  const moverZoom = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const flecha =
    'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-papel text-ciruela shadow-md transition-colors hover:bg-magenta hover:text-white md:flex';

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse">
      {/* Imagen principal */}
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[22px] bg-suave ring-1 ring-linea"
        onPointerMove={moverZoom}
        onPointerLeave={() => setZoom(null)}
        onTouchStart={(e) => (inicioX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (inicioX.current === null || n < 2) return;
          const dx = e.changedTouches[0].clientX - inicioX.current;
          inicioX.current = null;
          if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
        }}
      >
        <Image
          src={imagenes[actual]}
          alt={`${producto.nombre || 'Producto'} - imagen ${actual + 1} de ${n}`}
          fill
          sizes="(min-width: 768px) 60vw, 100vw"
          quality={90}
          priority={actual === 0}
          draggable={false}
          className="object-cover transition-transform duration-200 ease-out"
          style={{
            transform: zoom ? 'scale(1.8)' : 'scale(1)',
            transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : 'center',
          }}
        />

        {n > 1 && (
          <>
            <button type="button" onClick={() => ir(-1)} className={`${flecha} left-3`} aria-label="Imagen anterior">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button type="button" onClick={() => ir(1)} className={`${flecha} right-3`} aria-label="Imagen siguiente">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ciruela px-3 py-1 text-[12px] font-semibold text-white">
              {actual + 1} / {n}
            </span>
          </>
        )}
      </div>

      {/* Miniaturas: debajo en celular, a la izquierda en escritorio */}
      {n > 1 && (
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:max-h-[640px] md:w-[84px] md:flex-col md:overflow-y-auto [&::-webkit-scrollbar]:hidden">
          {imagenes.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              onClick={() => setActual(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-current={i === actual}
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-suave transition-colors md:w-full ${
                i === actual ? 'border-magenta' : 'border-transparent hover:border-borde'
              }`}
            >
              <Image src={url} alt={`${producto.nombre || 'Producto'} - miniatura ${i + 1}`} fill sizes="84px" draggable={false} className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}