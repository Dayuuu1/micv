import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

/**
 * Direcciones IPv4 de este equipo en la red local (p. ej. 192.168.1.20).
 * En desarrollo, Next.js solo atiende sus recursos internos (JS, recarga en caliente)
 * desde localhost; así también funciona al abrir la app desde el móvil u otro PC de la red.
 * Se pueden añadir más hosts con DEV_ORIGINS="host1,host2".
 */
const lanHosts = Object.values(networkInterfaces())
  .flat()
  .filter((i) => i && i.family === "IPv4" && !i.internal)
  .map((i) => i!.address);
const extraHosts = (process.env.DEV_ORIGINS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  allowedDevOrigins: [...lanHosts, ...extraHosts],
  cacheComponents: true,
  partialPrefetching: true,
  // Paquetes nativos / con binarios que no deben empaquetarse
  serverExternalPackages: ["@prisma/adapter-better-sqlite3"],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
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
