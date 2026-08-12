/** @type {import('next').NextConfig} */
const nextConfig = {
  // Bundle minimal (sans node_modules complet) requis par le Dockerfile :
  // produit .next/standalone/server.js, copié tel quel dans l'image finale.
  output: "standalone",
};

export default nextConfig;
