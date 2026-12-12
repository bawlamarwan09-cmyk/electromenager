# Aura Volt SEO audit — 12 December 2026

## Verified Search Console baseline in the owner's authenticated Brave session

Performance 3–10 December: 22 clicks, 522 impressions, 4.2% CTR, position 18.7. The 28-day view contains only eight available days, so a 90-day comparison cannot establish a longer trend. Indexation baseline supplied by the owner: 312 indexed, 93 excluded (53 alternate canonical, 29 noindex, five redirects, three crawled/not indexed, two 404, one canonical conflict). The live noindex report still shows 29; it is historical Google crawl data, not a current live test of all examples.

Product snippets: 80 invalid, zero valid; missing offers/review/aggregateRating. Breadcrumbs: 103 valid, zero invalid. Sitemap: successful, last read 10 December, 314 discovered URLs. Core Web Vitals: insufficient field data on both mobile and desktop; no field metric pass can be claimed.

## Completed implementation

- Unpriced, non-positive-price or non-eligible products use WebPage structured data. No invented Offer or review data. Properly priced eligible products retain Product/Offer markup.
- Request/checkout page explicitly noindex, follow, excluded from sitemap.
- Professional page targets wholesale intent with an explicit H1, existing confirmed wholesale minimum, relevant categories and delivery/SAV links.
- Remove the second home-page H1 in the mobile hero without changing its visual styling.

## Crawl baseline

`before-crawl.json`: 314 sitemap URLs plus six priority diagnostic URLs, 320 fetches. All sitemap URLs returned 200, with canonical and indexable metadata. Four legacy product examples resolve to the correct new product. Only /fr/ and /de/ return 404. They are not in the sitemap; do not redirect an unsupported German route to unrelated French content.

`redirect-map.json`: all 197 configured legacy product mappings, no mapping chains. The four priority redirects were checked live; exhaustive HTTP validation of all 197 is pending.

Three duplicate title/description groups remain (Venezia F035, Venezia plaque, Star Vision 43). Distinct products must be verified with stock/model identifiers before merging or rewriting. No products or database records were changed.

## Pending / not claimed completed

- Individual reassessment of all 29 historical noindex examples and all 53 alternate canonical URLs.
- Google's selected canonical for plaque-de-cuisson-venezia-2 and priority URL Inspection live tests.
- Product snippet issue validation after production deployment and Google's recrawl. Removing unsupported Product markup does not make unpriced pages eligible for rich product results.
- Full keyword query/page export, 7-day comparison, deeper local content review and lab performance benchmarks.
- Field Core Web Vitals require more traffic; no artificial lab score is supplied.
- After-deployment crawl, sitemap recheck and production metadata verification.

## Safety

Work is isolated in fix/aura-volt-complete-seo. The original checkout and its uncommitted product images are preserved. No migration, database write or credentials change is involved.
