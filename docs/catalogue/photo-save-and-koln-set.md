# Product photo saves and complete Koln set

The API saves `product.imageKey` and exposes it in the live storefront, but server-rendered homepage shelves and product galleries used the build-time catalogue props. Polling the API updated context without updating those image props, so a successfully saved replacement could still show the old photo.

Product photos now resolve an optional product slug against the live catalogue. The product gallery resolves its primary image and gallery against that same record, and resets its selected photo when the primary changes. Homepage shelves, category representatives and product cards pass the product slug. Gallery alternate selection remains independent. Dashboard save emits an immediate update event and a cross-tab storage notification; the normal polling/focus refresh remains in place.

The dashboard also previews the selected primary image, places it first in the gallery without duplicating the URL or retaining the replaced primary as the first view, and displays upload/save status. Uploading a file prepares the photo; Enregistrer applies it to the product. No upload limits, credentials, backend routes or prices/stock are changed.

The MK-520-MD packaging shows an espresso machine with a separate grinder alongside it. Its corrected transparent WebP contains both items. A versioned image alias covers the old seeded image URL until the database media reference is updated; a custom uploaded replacement is never overridden. The source photograph is retained. The illustration was made with the built-in image tool: faithfully reconstruct the complete two-piece foreground MK-520-MD set from its packaging, grinder left and machine right, both fully visible, same baseline, centered with margin, genuine transparent alpha, no carton/room/extra items.

Optional database text/media cleanup on the VPS, after pulling main:

```sh
sudo -u postgres psql -d auravolt -v ON_ERROR_STOP=1 -f database/imports/fix-koln-mk-520-md-image.sql
pm2 restart aura-volt-api
```

This targeted transaction preserves prices/stock and uploaded photo replacements. It corrects only the old media URL and the old claim that the grinder was integrated.

Validation: production-mode build/TypeScript, transparent-alpha check, and an isolated React DOM test where a live saved image replaces stale server props in both the product card and gallery while alternate gallery selection continues to work. No real admin session or production product was changed for the test.
