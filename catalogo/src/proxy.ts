import { NextResponse, type NextRequest } from 'next/server';

/**
 * Cabeceras de seguridad para todas las respuestas.
 * (En Next 15 o anterior, renombrá este archivo a middleware.ts y la función a `middleware`.)
 */
const esDesarrollo = process.env.NODE_ENV === 'development';

const CSP = [
  "default-src 'self'",
  // Next.js inyecta scripts en línea para hidratar la página. Con 'unsafe-inline' no hace falta nonce
  // y las páginas pueden seguir siendo estáticas (ISR).
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  // Las fotos de productos vienen de URLs https guardadas en la base de datos.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // El navegador solo habla con este sitio; la base de datos se consulta desde el servidor.
  `connect-src 'self'${esDesarrollo ? ' ws: wss:' : ''}`,
  // Solo el mapa de Google, y únicamente se carga cuando la persona toca "Ver mapa".
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(esDesarrollo ? [] : ['upgrade-insecure-requests']),
].join('; ');

const CABECERAS: Record<string, string> = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
};

export function proxy(_request: NextRequest) {
  const respuesta = NextResponse.next();
  for (const [nombre, valor] of Object.entries(CABECERAS)) respuesta.headers.set(nombre, valor);
  return respuesta;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
