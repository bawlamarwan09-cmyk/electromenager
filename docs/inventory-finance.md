# Stock, achats, ventes et dépenses

## Activation du VPS existant

Le frontend est déployé via Vercel. Le backend reste sur le VPS, processus PM2 `aura-volt-api`, base `auravolt`. Après fusion :

```sh
cd /var/www/auravolt
git pull --ff-only && node deployment/update-inventory.mjs
```

Le script vérifie le nom du processus et de la base, récupère la configuration existante sans afficher les secrets, crée un dump dans `/root`, applique la migration 009, accorde les droits à l’utilisateur de l’API, installe/génère/vérifie le backend, puis redémarre uniquement Aura Volt. Il contrôle `/health` et la protection de `/admin/inventory`. Une sauvegarde et la migration doivent réussir avant le redémarrage. Il n’applique aucune donnée de démonstration, ne réinitialise pas les quantités et ne touche pas aux autres projets. Migration réexécutable.

## Utilisation

1. Dashboard → Stock → Initialiser le stock : quantité réelle et coût d’achat unitaire moyen du stock déjà présent. Cette ouverture ne compte pas comme un achat récent.
2. `+ Achat` : quantité et coût d’achat unitaire réel, date et référence facultative.
3. `Vente` : quantité et prix effectivement vendu par unité. La vente décrémente immédiatement le stock. Les demandes web, devis et changements de statut des commandes ne créent aucune vente automatique.
4. `Perte / sortie sans vente` : diminution du stock et déduction du coût de la perte.
5. Onglet Dépenses : transport, loyer, salaires, énergie, entretien, publicité ou autre. Ne pas y ressaisir le prix des marchandises achetées.
6. Journal : date, produit, référence, quantités, coût, recettes et marge. Le dernier mouvement non annulé d’un produit peut être inversé. Les écritures et annulations sont conservées. L’ouverture ne peut pas être annulée via cette interface.

## Calculs et limites

Montants stockés en centimes entiers. Le coût moyen pondéré suit l’ordre d’enregistrement : (valeur du stock précédent + achat) / nouvelle quantité. Le coût d’une sortie est arrondi au centime ; la dernière unité reprend exactement le solde restant. Les mouvements sont transactionnels et verrouillent le produit pour empêcher les ventes concurrentes de dépasser le stock. Les identifiants des demandes protègent contre les doublons lors d’un nouvel envoi. Le journal conserve l’administrateur et l’heure réelle de saisie, séparément de la date choisie.

La marge de la période = recettes des ventes − coût des articles vendus − pertes enregistrées, avec écritures d’annulation. Le résultat net suivi = marge − dépenses saisies non annulées. Ce n’est pas une comptabilité fiscale complète : taxes, impôts, créances, dettes et amortissements non saisis ne sont pas calculés. La valeur du stock affichée est actuelle, quelle que soit la période. Quantités d’entrées et de ventes dans la table produits : cumul depuis le début du suivi hors annulations. Le coût inconnu d’un stock existant est signalé ; il n’est pas supposé nul.

Les stocks ouverts dans le journal ne sont plus modifiables directement via l’éditeur produit. Pas de suppression d’historique ni de vente sur stock négatif. Un produit archivé ne reçoit pas de nouveaux mouvements ; les annulations restent possibles.

## Validation

`npm test --prefix api` vérifie l’arithmétique et les routes avec le SQL réel exécuté sous PostgreSQL WASM (PGlite, adaptateur reproduisant les résultats Prisma). Migration réexécutée deux fois, auth, ouverture, achats à coûts variables, vente partielle, quantité insuffisante, pertes, annulations, dépense, annulation de dépense, périodes invalides et retries idempotents. Ce test ne remplace pas une vérification du déploiement avec PostgreSQL et Prisma sur le VPS. `npm run typecheck --prefix api` et `npm run build:server` complètent les vérifications.

## Réception simplifiée

Le bouton `Ajouter du stock` ouvre une fenêtre sur place. Choisir un produit existant ou `Nouveau produit`, puis saisir la quantité reçue, le prix d’achat unitaire et le prix unitaire à afficher sur le site. Le produit peut être créé dans la même fenêtre (nom, catégorie et marque requis ; référence générée si vide ; photo et description facultatives). La publication d’un nouveau produit est un choix explicite ; sinon il reste en brouillon.

Une seule transaction enregistre le nouveau produit si nécessaire, la réception, le coût du stock et le prix public. Un nouvel envoi avec le même identifiant n’ajoute pas de deuxième réception. Si le stock déjà présent n’a pas encore de coût connu, un champ supplémentaire demande son coût unitaire : il n’est jamais supposé égal au coût de la nouvelle livraison. Les ventes et stocks de départ s’ouvrent également dans une fenêtre, sans navigation vers une autre page. Les boutons d’enregistrement restent visibles pendant le défilement.

Cette évolution ne nécessite aucune migration supplémentaire après 009. Mettre à jour le code API et redémarrer `aura-volt-api` pour activer `/admin/inventory/receive`.
