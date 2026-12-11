import type { NextConfig } from "next";

// Las fotos de productos viven en Supabase Storage: next/image solo optimiza imágenes de ese host.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // La dirección de Vercel (*.vercel.app) redirige al dominio propio: así Google no indexa dos sitios iguales.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'k1000a.vercel.app' }],
        destination: 'https://k1000a.indumentarias.com.ar/:path*',
        permanent: true,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Calidades permitidas: 75 (por defecto), 85 (tarjetas y portada) y 90 (foto grande del producto)
    qualities: [75, 85, 90],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/**" }]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
