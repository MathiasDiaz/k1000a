'use client';

import { useState } from 'react';

/**
 * Mapa de Google que NO se carga hasta que la persona lo pide: no suma peso ni requests de terceros
 * a la página (buen rendimiento) y no setea cookies de Google a quien no lo usa.
 */
export default function MapaBajoDemanda({
  titulo,
  direccion,
  incrustado,
  enlace,
}: {
  titulo: string;
  direccion: string;
  incrustado: string;
  enlace: string;
}) {
  const [cargado, setCargado] = useState(false);

  return (
    <div className="md:row-span-4 md:grid md:grid-rows-subgrid">
      <h3 className="mb-1 text-[16px] font-bold">{titulo}</h3>
      <p className="mb-3 text-[14px] text-ciruela-suave">{direccion}</p>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-linea bg-suave">
        {cargado ? (
          <iframe
            src={incrustado}
            title={`Mapa: ${titulo}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setCargado(true)}
            className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-2 text-[14px] font-bold text-magenta transition-colors hover:bg-rosa/60 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-magenta"
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
            </svg>
            Ver mapa
            <span className="sr-only">: {titulo}</span>
          </button>
        )}
      </div>

      <a
        href={enlace}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block text-[14px] font-semibold underline underline-offset-4"
      >
        Cómo llegar: {titulo}<span className="sr-only"> (se abre en Google Maps)</span>
      </a>
    </div>
  );
}
