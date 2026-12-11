import type { Metadata, Viewport } from 'next';
import './globals.css';
import NavBar from '@/app/componentes/NavBar';
import { cuerpo } from '@/app/componentes/tienda';
import { DESCRIPCION_SITIO, IMAGEN_OG, NOMBRE_SITIO, OG_BASE, PALABRAS_CLAVE, SITE_URL, TITULO_HOME } from '@/lib/sitio';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITULO_HOME,
    template: `%s | ${NOMBRE_SITIO}`,
  },
  description: DESCRIPCION_SITIO,
  keywords: PALABRAS_CLAVE,
  applicationName: NOMBRE_SITIO,
  category: 'shopping',
  openGraph: {
    ...OG_BASE,
    title: TITULO_HOME,
    description: DESCRIPCION_SITIO,
  },
  twitter: { card: 'summary_large_image', title: TITULO_HOME, description: DESCRIPCION_SITIO, images: [IMAGEN_OG.url] },
  // Señales de ubicación para buscadores (búsquedas locales: "... Tucumán")
  other: { 'geo.region': 'AR-T', 'geo.placename': 'San Miguel de Tucumán' },
  formatDetection: { telephone: false },
  // Código de verificación de Google Search Console (opcional, se carga por variable de entorno)
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffc2e2',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-AR" className="h-full antialiased">
      <body className={`${cuerpo.className} flex min-h-full flex-col bg-papel text-ciruela`}>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-magenta focus:px-5 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Saltar al contenido
        </a>
        <NavBar />
        {children}
      </body>
    </html>
  );
}
