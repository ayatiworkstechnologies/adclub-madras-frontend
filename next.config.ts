import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The PGDA microsite lives under its batch year; keep the old programme URL working.
  async redirects() {
    return [
      { source: "/programmes/pgdam", destination: "/pgda/2026-2027", permanent: false },
      // Legal page URLs from the current site.
      { source: "/terms-conditions", destination: "/terms", permanent: true },
      { source: "/refund-and-cancellation", destination: "/refund-cancellation", permanent: true },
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
