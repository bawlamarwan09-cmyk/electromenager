# Aura Volt API — Express + Prisma + PostgreSQL

This is the replacement backend foundation. The existing Next storefront and Python dashboard are still running separately until their UI and data flows are migrated. No live website deployment depends on this API yet.

Create an empty development PostgreSQL database and set `DATABASE_URL` in `api/.env`. Apply the existing SQL schema in order (001–005), then optional demo fixtures; these SQL files currently own the database structure. Prisma maps the existing tables. **Do not use `prisma db push` against a database with existing data** until the schema has been reconciled with all existing SQL tables, views, constraints and indexes.

```sh
cd api
npm install
npm run db:generate
npm run admin:create
npm run dev
```

Set `STOREFRONT_ORIGIN` to the allowed Next origin. The API binds to `127.0.0.1:8100` by default; configure a reverse proxy and TLS for production. `POST /auth/login` returns an eight-hour bearer token. All `/admin/*` routes require it. `GET /catalogue` publishes products with status `published`; the current static Next site does not consume this endpoint yet. Product delete archives rather than removing its record. Category delete rejects categories with products through the database foreign key.

Next migration tasks: connect the category-first dashboard UI to these API routes, port image uploads and articles/promotions, replace the Python export with dynamic Next data reads, and deploy both services against PostgreSQL. Until then keep the existing dashboard as the source of truth for the current preview.
