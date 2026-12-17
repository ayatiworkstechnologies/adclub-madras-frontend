import type { NextConfig } from "next";
import { API_BASE_PATH } from "./src/lib/config/api";
import { BACKEND_API_URL } from "./src/lib/config/server";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Media uploads pass through the rewrite below. Keep this above the backend's
    // largest file (MEDIA_MAX_*_MB): Next.js silently cuts off longer bodies.
    proxyClientMaxBodySize: '25mb',
    proxyTimeout: 120_000,
  },
  // The PGDA microsite lives under its batch year; keep the old programme URL working.
  async redirects() {
    return [
      // Portal roots have no page of their own; the dashboards still check the session.
      { source: "/admin", destination: "/admin/dashboard", permanent: false },
      { source: "/admin/homepage", destination: "/admin/pages/homepage", permanent: false },
      { source: "/admin/about", destination: "/admin/pages/about", permanent: false },
      { source: "/admin/programmes", destination: "/admin/pages/pgda", permanent: false },
      { source: "/admin/events", destination: "/admin/pages/events/events", permanent: false },
      { source: "/admin/membership", destination: "/admin/pages/membership", permanent: false },
      { source: "/admin/careers", destination: "/admin/pages/careers/listings", permanent: false },
      { source: "/admin/news", destination: "/admin/pages/press/articles", permanent: false },
      { source: "/admin/press", destination: "/admin/pages/press/articles", permanent: false },
      { source: "/admin/headline", destination: "/admin/pages/headline/issues", permanent: false },
      // MADDYS is not part of this release; links in published content lead to the calendar.
      { source: "/maddys", destination: "/events", permanent: false },
      { source: "/admin/gallery", destination: "/admin/pages/gallery/albums", permanent: false },
      { source: "/member", destination: "/member/dashboard", permanent: false },
      { source: "/programmes/pgdam", destination: "/pgda/2026-2027", permanent: false },
      // Legal page URLs from the current site.
      { source: "/terms-conditions", destination: "/terms", permanent: true },
      { source: "/refund-and-cancellation", destination: "/refund-cancellation", permanent: true },
    ];
  },
  // Pages that read the CMS. By default Next.js lets browsers and proxies show an old copy while
  // they fetch the new one, which would bring back content that was just unpublished. Asking every
  // time is cheap: the answer is an empty 304 while nothing changed, and the server cache stays.
  async headers() {
    const ask = [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }];
    return ["/", "/about", "/events", "/events/:slug", "/gallery", "/gallery/:slug", "/membership", "/careers", "/press", "/headline", "/pgda/2026-2027", "/programmes/:programme(adtalks|sparks|workshops)"].map((source) => ({ source, headers: ask }));
  },
  // Browser API calls stay same-origin and are proxied to FastAPI.
  async rewrites() {
    return [{ source: `${API_BASE_PATH}/:path*`, destination: `${BACKEND_API_URL}/:path*` }];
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
