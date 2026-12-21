# Ad Club Madras — Design Rules

- **Design:** Match approved references. Follow hierarchy, alignment, contrast, balance, spacing and consistency. Preserve editorial layouts, textures, artwork and original copy.
- **Colours:** Reuse approved yellow, green, cream and black CSS tokens. No unapproved colours or gradients.
- **Typography:** Reuse approved fonts, weights and outlined styles. Use responsive `clamp()`, logical H1–H3 hierarchy and readable line heights. Avoid clipping.
- **Images:** Choose the format by purpose:
  - **PNG:** logos and transparent artwork.
  - **JPEG:** photographs.
  - **WebP:** optimised website images. Lossless WebP keeps artwork exact; lossy WebP at high quality suits photographs. Animated WebP is not accepted. Link previews get a JPEG copy, made on upload.
  - **PDF:** documents and newsletters.

  Keep image quality high while reducing file size. Preserve transparency and aspect ratio. Optimise dimensions, remove metadata, and compress PNG losslessly, JPEG at high quality and WebP at high quality or losslessly. Target artwork ≤150 KB, regular images ≤300 KB and hero ≤600 KB where feasible. Quality comes first. Lazy-load noncritical images.
- **Responsive:** Mobile-first; small mobile 320–374px, medium 375–479px, large 480–767px, tablet 768–1023px, laptop 1024–1279px, desktop 1280–1919px, wide 1920–2550px. Centre content above 2550px; backgrounds may remain full-width. No overflow, overlapping text or clipped CTAs.
- **Motion:** Static design first. Reuse GSAP/Lenis; prefer lightweight CSS hover effects. Respect reduced motion; disable pointer effects on touch. Sliders must support pause and manual controls. Upcoming Events: only inner white paper floats on hover; coloured papers stay static.
- **Code:** Reuse Next.js, TypeScript, Tailwind, shared components and typed CMS-ready data. Preserve unrelated functionality.
- **Validation:** Check responsive layouts through 2550px, accessibility, image quality, navigation, animation and browser errors. Run TypeScript, lint and build checks.
- **AI/token rules:** Read the reference and relevant files only. Modify only requested sections. Avoid duplicate code, dependencies and lengthy explanations. Report changed files, verified checks and blockers only. Never claim untested results or deploy without approval.
