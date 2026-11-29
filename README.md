# Aura Volt — Électroménager

Site Next.js 16 et interface d’administration `/dashboard/`, avec API Express, Prisma et PostgreSQL. Le catalogue de départ contient 189 produits, 30 catégories et huit guides. Les fiches restent à valider commercialement : prix, stocks, photos et caractéristiques varient selon les références.

## Prévisualisation statique

```sh
npm ci
npm run dev
npm run build
```

Sans `DATABASE_URL`, le site affiche le catalogue embarqué. Le dashboard ne peut pas enregistrer les changements en prévisualisation statique.

## Catalogue modifiable

Créer une base PostgreSQL vide, appliquer les scripts SQL `database/001_catalogue.sql` à `database/005_product_import_state.sql` dans l’ordre, puis :

```sh
npm ci
npm ci --prefix api
export DATABASE_URL='postgresql://USER:PASSWORD@127.0.0.1:5432/aura_volt?schema=public'
npm run db:generate --prefix api
npm run db:seed --prefix api
npm run admin:create --prefix api
npm run dev
```

Définir `DATABASE_URL` **avant** les commandes Prisma, seed et création du compte. Voir [deployment/README.md](deployment/README.md) pour le serveur. `npm run build:server` construit la version dynamique et `npm run start:server` lance Next et Express. Les pages des nouvelles catégories et des nouveaux produits publiés sont disponibles sans reconstruire. Les modifications et images passent par `/api/*`.

Le site ne traite pas les paiements en ligne. Vérifier les fiches avant publication et garder les sauvegardes du PostgreSQL, du snapshot et des images téléversées.
