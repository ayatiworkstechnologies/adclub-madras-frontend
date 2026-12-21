import type { NextConfig } from "next";
import { API_BASE_PATH } from "./src/lib/config/api";
import { BACKEND_API_URL } from "./src/lib/config/server";

/**
 * Content Security Policy, tested by e2e/public/csp.spec.ts on every public page and the main
 * admin screens. Scripts and styles allow 'unsafe-inline' because Next.js writes inline scripts
 * into statically generated pages, which cannot carry a per-request nonce. Everything else is
 * this site only, apart from the Google map on the Contact page.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self'",
  "frame-src 'self' https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // No "X-Powered-By: Next.js" header.
  poweredByHeader: false,
  partialPrefetching: true,
  experimental: {
    // Media uploads pass through the rewrite below. Keep this above the backend's
    // largest file (MEDIA_MAX_*_MB): Next.js silently cuts off longer bodies.
    proxyClientMaxBodySize: '25mb',
    proxyTimeout: 120_000,
    // Development only: no "Route ... outside of <Suspense>" messages, unless a page asks for the check
    // with `export const instant = true`. Two choices here always set it off: CMS content is kept for
    // 30 seconds, so that unpublished content goes quickly (the check wants 5 minutes), and the admin
    // and member areas check the login on every request.
    instantInsights: { validationLevel: 'manual-warning' },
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
      { source: "/admin/policies", destination: "/admin/pages/legal", permanent: false },
      // MADDYS is not part of this release; links in published content lead to the calendar.
      { source: "/maddys", destination: "/events", permanent: false },
      { source: "/admin/gallery", destination: "/admin/pages/gallery/albums", permanent: false },
      { source: "/member", destination: "/member/dashboard", permanent: false },
      // The PGDA page is the Programmes page. Event registration comes with a later release.
      { source: "/programmes", destination: "/pgda/2026-2027", permanent: false },
      { source: "/programmes/pgdam", destination: "/pgda/2026-2027", permanent: false },
      { source: "/events/register", destination: "/events", permanent: false },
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
    const pages = ["/", "/about", "/events", "/events/:slug", "/gallery", "/gallery/:slug", "/membership", "/careers", "/press", "/headline", "/contact", "/privacy-policy", "/terms", "/refund-cancellation", "/pgda/2026-2027", "/programmes/:programme(adtalks|sparks|workshops)"].map((source) => ({ source, headers: ask }));
    // Every response, the API and media included: no framing by other sites, no guessing of file
    // types, no full addresses sent to other sites, and no camera, microphone or location. HTTPS
    // (Strict-Transport-Security) is set by the reverse proxy in production, which knows the domain.
    const secure = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      // Production builds only: the development server needs eval for hot reloading.
      ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }] : []),
    ];
    return [{ source: "/:path*", headers: secure }, ...pages];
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
