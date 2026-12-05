# Five additions from the supplied December 5 photographs

- StarVision 0515018 1S, 32-inch HD Ready smart TV, Android 14 as printed.
- General Tecnomatic five-burner gas hob; exact model and dimensions remain unverified.
- E.GENIAL DE-200, 2 L electric kettle.
- Koln Triomphe RF4, three-burner gas stove.
- Koln T-607-C, iron with 180 ml reservoir.

The two StarVision views identify one product; the two kettle views identify one product. Both images inside the supplied ZIP were inspected. No verified matching records existed in the current seed. Fers à repasser is a new category in Petit électroménager; Bouilloires is visible again when it contains products.

Specifications come from the supplied packaging. The kettle identity/capacity/power is also corroborated by https://www.marjanemall.ma/p/e-genial-de-200-bouilloire-electrique-en-acier-inoxydable-2l-1500w-a-1750w-arret-automatique-c41a979006300907402 . No reliable exact-model listing was found for the other products. Do not transfer specifications from similar models. No prices, stock quantities or missing warranty terms were invented. The TV's printed one-year warranty is identified as an on-pack claim subject to confirmation.

## Images

Five transparent WebP illustrations are in `public/images/catalogue-sourced/illustration-{product-slug}.webp`. They were generated using the built-in image tool from the supplied carton images, then resized/encoded preserving alpha. Their descriptions and alt text explicitly identify them as illustrations, not manufacturer photographs. Source photographs are retained separately in `public/images/catalogue-real/{product-slug}-source-{n}.webp` and linked in each product's sources.

Prompt set: reconstruct only the appliance pictured on each supplied carton, matching its visible geometry, materials, colors and controls; centered standalone ecommerce product illustration, soft studio lighting, true transparent alpha background, no carton, props, outside labels, invented features or certification marks. Product-specific constraints: TV thin black bezel/two feet; kettle brushed steel/black handle-lid-base/red switch; hob five burners including central burner/black grates; RF4 two large lateral burners/small central burner/three knobs/open lid/tricolor fascia; iron white body/translucent grey tank/red accent.

## Existing production database

After deploying the frontend assets, run on the Aura Volt VPS:

```sh
cd /var/www/auravolt
git pull --ff-only
sudo -u postgres psql -d auravolt -v ON_ERROR_STOP=1 -f database/imports/new-products-2026-12-05.sql
pm2 restart aura-volt-api
```

The transaction inserts missing brands/categories and only these five new products. An existing slug or SKU is left untouched. Specifications and images are inserted only for rows created in that transaction, making repeat execution safe and preserving existing admin prices, stock and edits. Do not run the full seed against the existing database.

Verify `/storefront` contains all five slugs after the API restarts. A frontend deployment alone does not populate the VPS database.

## Additional StarVision 40-inch TV

The later photograph identifies StarVision 0515040, 40 inches. Added as a separate product, not a size change to the 32-inch model. The packaging contains both an FHD symbol and the words HD Ready; the exact resolution is explicitly unconfirmed. No Android version, connector list, power, or warranty terms were copied from the 32-inch model.

Run `database/imports/starvision-40-2026-12-05.sql` separately on the existing database after `git pull --ff-only`, then restart `aura-volt-api`. It is additive and safe to repeat.

The transparent illustrative asset is `public/images/catalogue-sourced/illustration-starvision-0515040-40-pouces.webp`, generated with the built-in image tool using this prompt: reconstruct only the black frameless TV shown on the supplied carton, two splayed feet, straight-on view, neutral landscape on screen, centered standalone ecommerce illustration, true alpha transparency, no carton/room/invented UI or specifications. Original evidence: `public/images/catalogue-real/starvision-0515040-40-pouces-source.webp`.
