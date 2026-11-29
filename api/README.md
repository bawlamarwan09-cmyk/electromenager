# Aura Volt API

Express + Prisma + PostgreSQL powers the live Next.js dashboard and catalogue. See [deployment/README.md](../deployment/README.md) for initialization and production commands. Set `DATABASE_URL` before `npm run dev` at the repository root. The API listens on `127.0.0.1:8100` and Next proxies it at `/api/*`.

`POST /auth/login` returns an eight-hour bearer session. The category, brand, product, promotion and article routes under `/admin/*` require it. Uploaded PNG, JPEG and WebP images are saved to the persistent uploads directory. Product deletion archives the record. The public storefront and sitemap are generated from PostgreSQL in server mode; edits refresh an atomic JSON snapshot read by Next.js.

The existing `database/*.sql` files own the schema. Prisma maps the tables; do not run `prisma db push` against an existing database. The one-time seed imports `database/storefront.seed.json.gz`. Running it again overwrites existing product descriptions, images, specifications, and article sections.
