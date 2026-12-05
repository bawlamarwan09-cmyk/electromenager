# Mobile homepage performance

Baseline supplied PageSpeed report: https://pagespeed.web.dev/analysis/https-auravolts-com/1txj2k7pmdulvae9uuz6lg?form_factor=mobile

Observed report: performance 74, accessibility 96, best practices 100, SEO 100. FCP 1.8 s, LCP 8.0 s, TBT 0 ms, CLS 0.001, speed index 3.3 s. Image delivery estimates 7,590 KiB savings from an 8,903 KiB total payload. Large original product images and Bonomi's 910 KiB PNG were explicitly identified. Service-strip secondary text failed contrast.

Changes:
- Responsive Next image delivery and explicit dimensions for product cards, category thumbnails, brand logos and hero images. Original cutouts are retained and transparency is preserved by the optimizer. Remote image hosts are limited to the existing logo sources; the existing Bosch SVG stays unoptimized.
- Only the initial room's images render on first load; later rooms render when selected and remain available for subsequent transitions. Autoplay, hotspots, carousel controls, product card position and brand marquee remain functional.
- Mobile sharp image and blurred background use the same responsive image pipeline instead of CSS downloading original backgrounds separately.
- Disable speculative product-route prefetch on homepage shelves.
- Self-host the two existing font families as Latin variable WOFF2 files (French accents included), preserving their original licenses; remove the render-blocking Google CSS import.
- Increase service-strip paragraph contrast; mark thumbnails redundant with adjacent link titles as decorative.

Validation: production-mode build and TypeScript; inspect deployed image optimizer responses, homepage slideshow and hotspots; rerun PageSpeed on the published site. Lab scores vary by run; do not equate them with field Core Web Vitals. The baseline has no field data.

## Published verification

First post-change report: https://pagespeed.web.dev/analysis/https-auravolts-com/yfyg6k274kiia7t4spz5xq?form_factor=mobile

Mobile: performance 93, accessibility 100, best practices 100, SEO 100; FCP 1.2 s, LCP 3.2 s, TBT 10 ms, CLS 0.001, speed index 2.8 s. Remaining estimated image savings fell from 7,590 KiB to 46 KiB. Desktop: performance 100 and accessibility/SEO 100; its remaining image-aspect-ratio warning exposed the older stretched full-height room layout. Follow-up: give the room and its hotspot canvas the same 16:9 dimensions and center/crop that canvas within tall desktop viewports, preserving the room's proportions and hotspot alignment together.

Live browser checks confirmed loaded responsive images, room autoplay, and opening/stepping/closing the fridge product viewer.
