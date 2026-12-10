import Link from 'next/link';
import { titulos } from '@/app/componentes/tienda';

export default function NotFound() {
  return (
    <main id="contenido" className="flex flex-col items-center justify-center px-6 py-28 text-center">
      <h1 className={`${titulos.className} mb-3 text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em]`}>
        Página no encontrada
      </h1>
      <p className="mb-8 max-w-[380px] text-apagado">
        Puede que el producto ya no esté disponible o que el link sea incorrecto.
      </p>
      <Link
        href="/filtro"
        className="inline-flex h-12 items-center rounded-full bg-magenta px-10 text-[14px] font-bold text-white no-underline transition-colors hover:bg-ciruela focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta"
      >
        Ver el catálogo
      </Link>
    </main>
  );
}
