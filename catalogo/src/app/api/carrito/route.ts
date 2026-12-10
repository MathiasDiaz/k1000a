import { NextResponse } from 'next/server';
import { sanitizarItems } from '@/lib/carrito';
import { obtenerItemsCarrito } from '@/lib/productos';

export const dynamic = 'force-dynamic';

const CABECERAS = { 'Cache-Control': 'no-store' };
const MAX_BYTES = 8_192;

const error = (mensaje: string, status: number) =>
  NextResponse.json({ error: mensaje }, { status, headers: CABECERAS });

/** Verifica que la petición venga de este mismo sitio (frena el uso desde páginas de terceros). */
function mismoOrigen(request: Request) {
  const origen = request.headers.get('origin');
  if (!origen) return true; // peticiones del propio navegador sin Origin (p. ej. same-origin GET) o herramientas
  try {
    return new URL(origen).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!mismoOrigen(request)) return error('Origen no permitido.', 403);

  if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
    return error('Formato no soportado.', 415);
  }

  const crudo = await request.text();
  if (crudo.length > MAX_BYTES) return error('Solicitud demasiado grande.', 413);

  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(crudo);
  } catch {
    return error('JSON inválido.', 400);
  }

  const items = sanitizarItems((cuerpo as { items?: unknown } | null)?.items);
  if (items.length === 0) {
    return NextResponse.json({ items: [], noDisponibles: [] }, { headers: CABECERAS });
  }

  try {
    return NextResponse.json(await obtenerItemsCarrito(items), { headers: CABECERAS });
  } catch (e) {
    console.error('[api/carrito]', e);
    return error('No pudimos verificar el carrito. Probá de nuevo.', 502);
  }
}
