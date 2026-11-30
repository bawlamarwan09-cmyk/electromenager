# Aura Volt production deployment

The live site requires a PostgreSQL database and two Node processes: Next.js and Express. `npm run start:server` starts both on the same host. Next exposes `/dashboard/` and proxies `/api/*` to Express, including uploaded images. Run behind HTTPS with a reverse proxy to `127.0.0.1:3000`; never expose port 8100 publicly.

1. Set the values in `live.env.example` as process environment variables, including a real `STOREFRONT_ORIGIN` and persistent `STOREFRONT_PATH`. Keep the uploads directory (`public/images/catalogue-uploads`) persistent and writable by the API process.
2. On a new empty PostgreSQL database, run `database/001_catalogue.sql` through `006_b2b_leads.sql` in numeric order with `psql -v ON_ERROR_STOP=1 -f ...`. Do not run these CREATE TABLE scripts again on an existing database. Back it up before importing.
3. Run `npm ci`, `npm ci --prefix api`, `npm run db:generate --prefix api`, `npm run db:seed --prefix api`, then `npm run admin:create --prefix api`. The seed is for an empty database; rerunning it overwrites product details.
4. Run `npm run build:server` and `npm run start:server` under a process manager. Verify `/api/health` through the Next origin and sign in at `/dashboard/`.

The static `npm run build` remains available for the preview. It has no writable dashboard. New categories and products become available without rebuilding only in live server mode.

### Revendeurs — demandes B2B
For an existing database, back it up and apply only `database/006_b2b_leads.sql` with psql and ON_ERROR_STOP=1 before deploying the new API. Do not reseed. Run Prisma generate, build the frontend in live mode, restart both services, and test a lead using authorized test contact details, then delete it in Demandes B2B. Confirm the production origin matches STOREFRONT_ORIGIN exactly (no trailing slash). The form stores leads in PostgreSQL; no email/WhatsApp notification is sent. Static builds explicitly disable submission. The owner must review the consent wording, data retention, and access policy before launch.
