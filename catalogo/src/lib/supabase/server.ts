import { createServerClient } from '@supabase/ssr';

export function createClient(opciones: { sinCache?: boolean } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !clave) {
    throw new Error('Faltan las variables de entorno de Supabase (URL y clave pública).');
  }

  return createServerClient(url, clave, {
    cookies: { getAll: () => [], setAll: () => {} },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, opciones.sinCache ? { ...init, cache: 'no-store' } : ({ ...init, next: { revalidate: 60 } } as RequestInit)),
    },
  });
}
