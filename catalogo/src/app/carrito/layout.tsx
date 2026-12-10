import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// El carrito es privado de cada visitante: no tiene sentido que aparezca en buscadores.
export const metadata: Metadata = {
  title: 'Tu carrito',
  robots: { index: false, follow: false },
};

export default function CarritoLayout({ children }: { children: ReactNode }) {
  return children;
}
