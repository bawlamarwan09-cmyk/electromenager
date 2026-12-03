# Catalogue Aura Volt

La migration cible PostgreSQL. Exécuter une fois sur une base de développement vide avec un compte autorisé à créer des tables.

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/001_catalogue.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/demo.sql
```

Le deuxième fichier est facultatif. Il reprend les références fictives du site pour tester le futur dashboard. Les identifiants sont stables et distincts des slugs éditables. Le statut publié dans ces fixtures signifie visible dans le catalogue de démonstration. Le site statique lit encore les données TypeScript.

Une famille dépend d’un univers. Chaque produit possède une marque, une famille, une référence unique et une liste ordonnée de caractéristiques. Le tarif est enregistré en centimes de dirham. Une valeur NULL permet de gérer un prix sur demande. Les marques proposées par un filtre se déduisent des produits publiés de la famille.

Une comparaison est facultative. Enregistrer la paire dans l’ordre croissant des identifiants. Les clés étrangères imposent une famille commune et autorisent deux marques différentes. Archiver un produit via son statut conserve ses relations.

## Articles et guides

Appliquer `002_articles.sql` après la migration du catalogue. Pour charger les huit guides de démonstration et leurs liens actuels, appliquer ensuite `demo_articles.sql` après `demo.sql`. Les deux fichiers de démonstration sont facultatifs.

Un article commence en brouillon. Ses sources peuvent contenir les informations reçues du client ou une URL documentaire. Ses sections sont ordonnées. Les associations aux catégories, produits et marques sont facultatives et éditables indépendamment. Le lien principal déjà utilisé par chaque famille est conservé dans `category.guide_slug`. Les associations de marque et les sources documentaires se renseignent lorsque les informations sont disponibles.


## Commandes et demandes de devis

Après l’installation des migrations précédentes, appliquer `008_store_requests.sql` sur la base PostgreSQL de production. Les demandes envoyées depuis le panier ou le formulaire de devis seront ensuite stockées dans `store_request` et visibles dans l’onglet « Commandes & devis » du dashboard. Une commande enregistrée reste une demande à confirmer par l’équipe : aucun paiement en ligne n’est traité.
