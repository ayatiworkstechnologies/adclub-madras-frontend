import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Event posters are served from the club's CMS until they move into the new backend.
  images: {
    remotePatterns: [new URL("https://admin.adclubmadras.com/backend/uploads/**")],
  },
  // The PGDA microsite lives under its batch year; keep the old programme URL working.
  async redirects() {
    return [{ source: "/programmes/pgdam", destination: "/pgda/2026-2027", permanent: false }];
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
