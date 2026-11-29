import fs from 'node:fs';
import zlib from 'node:zlib';

const path = new URL('../database/storefront.seed.json.gz', import.meta.url);
const data = JSON.parse(zlib.gunzipSync(fs.readFileSync(path)));

// Specifications transcribed from the product packaging/photos. Keep this list
// limited to legible, unambiguous labels; do not infer performance figures.
const photoFacts = {
  'aspirateurs-photo-092': { 'Référence visible': 'TB20L', 'Capacité de cuve': '20 L', 'Usage indiqué': 'Aspiration eau et poussières', 'Longueur du câble': '4 m' },
  'aspirateurs-photo-187': { 'Capacité de cuve': '30 L', 'Puissance indiquée': '1 200 W', 'Tension indiquée': '220 V', 'Longueur du câble': '4,5 m', 'Usage indiqué': 'Aspiration eau et poussières' },
  'aspirateurs-photo-189': { 'Référence visible': 'SL631', 'Capacité de cuve': '20 L', 'Puissance indiquée': '1 200 W' },
  'aspirateurs-photo-091': { 'Référence visible': 'GO-9345', 'Marque indiquée': 'KENZ', 'Configuration': 'Aspirateur sans sac 3-en-1', 'Puissance maximale indiquée': '2 000 W', 'Filtre indiqué': 'HEPA' },
  'blenders-photo-073': { 'Référence visible': 'A-268', 'Marque indiquée': 'Alaska New', 'Capacité du bol': '1,5 L', 'Puissance indiquée': '1 500 W', 'Vitesses indiquées': '5 vitesses et fonction pulse', 'Fonction indiquée': 'Broyage de glace' },
  'blenders-photo-071': { 'Référence visible': 'Z920', 'Marque indiquée': 'E.GENIAL', 'Capacité du bol': '1,5 L', 'Puissance indiquée': '500 W', 'Vitesses indiquées': '5 vitesses et fonction pulse', 'Fonction indiquée': 'Broyage de glace', 'Sécurité indiquée': 'Protection contre la surchauffe' },
  'chauffages-photo-064': { 'Référence visible': 'QH-2000B', 'Type indiqué': 'Chauffage quartz', 'Puissance indiquée': '2 000 W', 'Réglages indiqués': '5 niveaux de chauffe', 'Mobilité indiquée': '4 roulettes' },
  'chauffages-photo-066': { 'Référence visible': 'QH-80C', 'Type indiqué': 'Chauffage quartz', 'Puissance indiquée': '800 W', 'Réglages indiqués': '2 niveaux de chauffe' },
  'chauffages-photo-132': { 'Référence visible': 'CHFELEC-PTC-1950', 'Type indiqué': 'Chauffage électrique tour PTC' },
  'chauffages-photo-138': { 'Référence visible': 'CHFELEC-PTC-1920-R', 'Type indiqué': 'Chauffage électrique tour PTC', 'Commande indiquée': 'Télécommande' },
  'chauffages-photo-139': { 'Référence visible': 'CHFELEC-PTC-1950-R', 'Type indiqué': 'Chauffage électrique tour PTC', 'Commande indiquée': 'Télécommande', 'Effet visuel indiqué': 'Effet flamme' },
  'chauffe-eau-photo-029': { 'Marque indiquée': 'Junkers Bosch', 'Énergie': 'Gaz', 'Débit indiqué': '6 L' },
  'fours-posables-photo-043': { 'Référence visible': 'TV45-F01', 'Marque indiquée': 'Techvision', 'Capacité': '45 L', 'Puissance indiquée': '1 400 W', 'Cuisson indiquée': 'Turbo Fan', 'Éclairage': 'Lampe intérieure', 'Garantie indiquée': '2 ans' },
  'fours-posables-photo-044': { 'Référence visible': 'TV65-F01', 'Marque indiquée': 'Techvision', 'Puissance indiquée': '1 600 W', 'Cuisson indiquée': 'Turbo Fan', 'Porte indiquée': 'Double vitrage', 'Éclairage': 'Lampe intérieure', 'Garantie indiquée': '2 ans' },
  'fours-posables-photo-039': { 'Référence visible': 'F035', 'Marque indiquée': 'Venezia', 'Capacité': '35 L', 'Puissance indiquée': '1 300 W' },
  'fours-posables-photo-060': { 'Référence visible': 'F027', 'Marque indiquée': 'Venezia', 'Capacité': '27 L', 'Puissance indiquée': '1 300 W' },
  'fours-posables-photo-063': { 'Référence visible': 'F065', 'Marque indiquée': 'Venezia', 'Capacité': '65 L', 'Puissance indiquée': '2 000 W', 'Cuisson indiquée': 'Turbo Fan', 'Porte indiquée': 'Double vitrage', 'Éclairage': 'Lampe intérieure' },
  'refrigerateurs-photo-170': { 'Références visibles': 'RFR2PNF-DS420N / RFR2PNF-DS480N / RFR2PNF-DS520N', 'Froid indiqué': 'No Frost' },
  'refrigerateurs-photo-171': { 'Référence visible': 'M390', 'Capacité indiquée': '390 L', 'Froid indiqué': 'Defrost', 'Configuration visible': 'Deux portes' },
  'refrigerateurs-photo-172': { 'Référence visible': 'M520N', 'Capacité indiquée': '520 L', 'Froid indiqué': 'No Frost', 'Configuration visible': 'Deux portes' },
  'refrigerateurs-photo-173': { 'Référence visible': 'M480N', 'Capacité indiquée': '480 L', 'Froid indiqué': 'No Frost', 'Configuration visible': 'Deux portes' },
  'refrigerateurs-photo-174': { 'Référence visible': 'M250', 'Capacité indiquée': '250 L', 'Froid indiqué': 'Defrost', 'Configuration visible': 'Deux portes' },
  'refrigerateurs-photo-175': { 'Référence visible': 'M420N', 'Capacité indiquée': '420 L', 'Froid indiqué': 'No Frost', 'Configuration visible': 'Deux portes' },
  'machines-a-cafe-photo-067': { 'Référence visible': 'MK-718', 'Marque indiquée': 'KOLN', 'Puissance indiquée': '1 350 W', 'Pression de pompe': '20 bar', 'Réservoir': '1,3 L', 'Fonction indiquée': 'Préparation de deux cafés simultanément', 'Commandes indiquées': 'Écran tactile' },
  'machines-a-cafe-photo-068': { 'Référence visible': 'MK-868', 'Marque indiquée': 'KOLN', 'Puissance indiquée': '850 W', 'Pression de pompe': '20 bar', 'Réservoir': '1,8 L', 'Fonction indiquée': 'Préparation de deux cafés', 'Accessoire indiqué': 'Buse vapeur' },
  'barbecues-electriques-photo-149': { 'Référence visible': 'LD-603' },
  'barbecues-electriques-photo-150': { 'Référence visible': 'LD-602' },
  'barbecues-electriques-photo-151': { 'Référence visible': 'LD-610' },
  'chauffages-photo-147': { 'Type indiqué': 'Chauffage électrique portable', 'Caractéristiques visibles': 'Angle réglable, léger et transportable' },
  'chauffages-photo-065': { 'Type indiqué': 'Chauffage quartz' },
  'chauffages-photo-138': { 'Référence visible': 'CHFELEC-PTC-1920-R' },
  'machines-a-laver-photo-017': { 'Référence visible': 'XPB150-2170' },
  'blenders-photo-071': { 'Marque indiquée': 'GENIAL', 'Puissance indiquée': '500 W' },
  'rechauds-electriques-photo-093': { 'Puissance indiquée': '2 000 W' },
  'plaques-de-cuisson-photo-087': { 'Type indiqué': 'Plaque de cuisson à gaz encastrable', 'Finition indiquée': 'Inox', 'Caractéristiques visibles': 'Traitement anti-rouille et allumage électrique' },
  'climatiseurs-photo-165': { 'Références visibles': 'CLIMIV-9000 / CLIMIV-12000 / CLIMIV-18000 / CLIMIV-24000' },
  'distributeurs-eau-photo-191': { 'Référence visible': 'FJ-WD-202RF', 'Fonction indiquée': 'Distributeur avec réfrigérateur intégré' },
  'refrigerateurs-photo-167': { 'Références visibles': 'MINB2P-BCD-1098A / MINB2P-BCD-1088A', 'Configuration visible': 'Mini-réfrigérateurs deux portes' },
  'refrigerateurs-photo-170': { 'Références visibles': 'RFR2PNF-DS420N / RFR2PNF-DS480N / RFR2PNF-DS520N', 'Froid indiqué': 'No Frost' },
  'televiseurs-photo-104': { 'Taille indiquée': '55 pouces', 'Plateforme indiquée': 'Google TV' },
  'televiseurs-photo-105': { 'Référence visible': '515032', 'Marque indiquée': 'Star Vision' },
  'televiseurs-photo-109': { 'Référence visible': '515043', 'Marque indiquée': 'Star Vision' },
  'televiseurs-photo-193': { 'Taille indiquée': '32 pouces', 'Technologie indiquée': 'LED 2K', 'Plateforme indiquée': 'Google TV' },
  'televiseurs-photo-194': { 'Référence visible': '32EAHD-A24', 'Plateforme indiquée': 'Google TV' },
  'climatiseurs-photo-166': { 'Références visibles': 'CLIMIV-9000-INW-BL / 12000 / 18000 / 24000', 'Technologie indiquée': 'Inverter', 'Modes visibles': 'Refroidissement et chauffage' },
  'climatiseurs-photo-168': { 'Références visibles': 'CLIMIV-9CHSAI/XA / 12CHSAI/XA / 18CHSAI/XA', 'Technologie indiquée': 'Inverter', 'Modes visibles': 'Refroidissement et chauffage' },
  'cuisinieres-photo-148': { 'Largeur indiquée': '80 cm', 'Foyers': '5 brûleurs', 'Allumage': 'Automatique', 'Sécurité indiquée': 'Sécurité anti-fuite de gaz', 'Minuteur': 'Oui', 'Finition': 'Inox et verre trempé', 'Garantie indiquée': '1 an' },
  'fours-posables-photo-059': { 'Cuisson indiquée': 'Turbo Fan', 'Porte indiquée': 'Double vitrage' },
  'machines-a-laver-photo-141': { 'Capacité indiquée': '12,5 kg', 'Type': 'Semi-automatique à deux cuves', 'Fonctions visibles': 'Lavage et essorage', 'Garantie indiquée': '1 an' },
  'machines-a-laver-photo-142': { 'Capacité indiquée': '8,5 kg', 'Type': 'Semi-automatique à deux cuves', 'Fonctions visibles': 'Lavage et essorage' },
  'machines-a-laver-photo-143': { 'Capacité indiquée': '14,5 kg', 'Type': 'Semi-automatique à deux cuves', 'Fonctions visibles': 'Lavage et essorage', 'Garantie indiquée': '1 an' },
  'machines-a-laver-photo-131': { 'Référence visible': 'TB1100' },
  'machines-a-laver-photo-133': { 'Référence visible': 'TB1500' },
  'machines-a-laver-photo-134': { 'Référence visible': 'TB1300' },
  'machines-a-cafe-photo-069': { 'Référence visible': 'MK-520-MD', 'Marque indiquée': 'KOLN', 'Puissance indiquée': '1 500 W', 'Pression de pompe': '20 bar', 'Réservoir': '1,2 L', 'Fonction indiquée': 'Broyeur à grains intégré, préparation de deux cafés' },
  'machines-a-cafe-photo-070': { 'Référence visible': 'MK-819', 'Marque indiquée': 'KOLN', 'Puissance indiquée': '850 W', 'Pression de pompe': '20 bar', 'Réservoir': '1,8 L', 'Fonction indiquée': 'Préparation de deux cafés' },
  'plaques-de-cuisson-photo-136': { 'Foyers': '5 brûleurs', 'Finition': 'Surface inox', 'Grilles': 'Fonte', 'Commandes': 'Boutons frontaux' },
  'plaques-de-cuisson-photo-137': { 'Foyers': '5 brûleurs', 'Finition': 'Surface inox', 'Grilles': 'Fonte', 'Commandes': 'Boutons frontaux' },
  'plaques-de-cuisson-photo-140': { 'Foyers': '5 brûleurs', 'Finition': 'Surface inox', 'Grilles': 'Fonte', 'Commandes': 'Boutons frontaux' },
  'plaques-de-cuisson-photo-145': { 'Foyers': '4 brûleurs', 'Finition': 'Surface inox', 'Grilles': 'Fonte', 'Commandes': 'Boutons frontaux' },
  'plaques-de-cuisson-photo-146': { 'Foyers': '5 brûleurs', 'Finition': 'Surface inox', 'Grilles': 'Fonte', 'Commandes': 'Boutons frontaux' },
  'plaques-de-cuisson-photo-076': { 'Référence visible': 'PH-5850S', 'Foyers': '5 brûleurs', 'Type': 'Plaque à gaz encastrable' },
  'plaques-de-cuisson-photo-079': { 'Référence visible': 'HAL-46013S', 'Foyers': '5 brûleurs' },
  'plaques-de-cuisson-photo-114': { 'Référence visible': 'RCPi-BR-7800S-INOX', 'Largeur indiquée': '75 cm', 'Foyers': '5 brûleurs', 'Finition': 'Inox' },
  'plaques-de-cuisson-photo-115': { 'Référence visible': 'RCPi-BH-9500S-INOX', 'Largeur indiquée': '90 cm', 'Foyers': '5 brûleurs', 'Finition': 'Inox' },
  'plaques-de-cuisson-photo-121': { 'Référence visible': 'RCEI-PH-7100CI-INOX', 'Foyers': '5 brûleurs', 'Finition': 'Inox' },
  'plaques-de-cuisson-photo-122': { 'Référence visible': 'PH-90GC/MSG', 'Largeur indiquée': '90 cm', 'Foyers': '5 brûleurs', 'Finition': 'Verre noir' },
  'plaques-de-cuisson-photo-123': { 'Référence visible': 'RCEV-46014-GBB', 'Largeur indiquée': '60 cm', 'Foyers': '5 brûleurs', 'Finition': 'Verre trempé noir' },
  'plaques-de-cuisson-photo-124': { 'Référence visible': 'PH-90GCWS/MSG', 'Largeur indiquée': '90 cm', 'Foyers': '5 brûleurs', 'Finition': 'Verre noir' },
  'plaques-de-cuisson-photo-129': { 'Référence visible': 'RCPi-BH-7800-INOX', 'Largeur indiquée': '70 cm', 'Foyers': '5 brûleurs', 'Finition': 'Inox' },
  'rechauds-gaz-photo-176': { 'Référence visible': 'RCPM-1K-003SC-P', 'Foyers': '3 brûleurs' },
  'rechauds-gaz-photo-178': { 'Référence visible': 'RCP-I-R/3-JK-03HD-SC', 'Foyers': '3 brûleurs', 'Finition': 'Inox' },
  'rechauds-gaz-photo-182': { 'Référence visible': 'IK-E4P-S', 'Foyers': '4 brûleurs', 'Finition': 'Inox' },
  'rechauds-gaz-photo-179': { 'Référence visible': 'RCPI-O-300-BB', 'Foyers': '3 brûleurs', 'Finition': 'Marron' },
  'rechauds-gaz-photo-180': { 'Référence visible': 'RCPI-O-300-BS', 'Foyers': '3 brûleurs', 'Finition': 'Noir' },
  'rechauds-gaz-photo-181': { 'Référence visible': 'RCPI-O-300-KS', 'Foyers': '3 brûleurs', 'Finition': 'Gris' },
  'refrigerateurs-photo-169': { 'Référence visible': 'M580FD', 'Configuration visible': 'Quatre portes', 'Froid indiqué': 'No Frost' },
  'presse-agrumes-photo-155': { 'Référence visible': 'SM-CJ2', 'Marque indiquée': 'KOLN', 'Accessoire indiqué': 'Trois cônes interchangeables' },
  'televiseurs-photo-204': { 'Taille indiquée': '32 pouces', 'Technologie indiquée': 'QLED Full HD', 'Plateforme indiquée': 'Android 15' },
  'televiseurs-photo-198': { 'Taille indiquée': '65 pouces', 'Définition indiquée': '4K', 'Plateforme indiquée': 'Android 15' },
};
for (const product of data.products) {
  if (photoFacts[product.slug]) product.specs = { ...(product.specs || {}), ...photoFacts[product.slug] };
}

const nameFixes = {
  'aspirateurs-photo-092': 'Aspirateur industriel Venezia TB20L eau et poussières 20 L',
  'aspirateurs-photo-187': 'Aspirateur industriel Venezia eau et poussières 30 L',
  'aspirateurs-photo-189': 'Aspirateur industriel Venezia SL631 20 L',
  'aspirateurs-photo-091': 'Aspirateur sans sac KENZ GO-9345 3-en-1',
  'blenders-photo-073': 'Blender Alaska New A-268 1,5 L',
  'blenders-photo-071': 'Blender E.GENIAL Z920 1,5 L',
  'chauffages-photo-064': 'Chauffage quartz Venezia QH-2000B 2 000 W',
  'chauffages-photo-066': 'Chauffage quartz Venezia QH-80C 800 W',
  'chauffages-photo-132': 'Chauffage tour Venezia PTC-1950',
  'chauffages-photo-138': 'Chauffage tour Venezia PTC-1920-R avec télécommande',
  'chauffages-photo-139': 'Chauffage tour Venezia PTC-1950-R avec télécommande',
  'chauffe-eau-photo-029': 'Chauffe-eau à gaz Junkers Bosch 6 L',
  'fours-posables-photo-043': 'Four posable Techvision TV45-F01 45 L',
  'fours-posables-photo-044': 'Four posable Techvision TV65-F01',
  'fours-posables-photo-039': 'Four électrique posable Venezia F035 35 L',
  'fours-posables-photo-060': 'Four électrique posable Venezia F027 27 L',
  'fours-posables-photo-063': 'Four électrique posable Venezia F065 65 L',
  'refrigerateurs-photo-171': 'Réfrigérateur Venezia M390 390 L Defrost',
  'refrigerateurs-photo-172': 'Réfrigérateur Venezia M520N 520 L No Frost',
  'refrigerateurs-photo-173': 'Réfrigérateur Venezia M480N 480 L No Frost',
  'refrigerateurs-photo-174': 'Réfrigérateur Venezia M250 250 L Defrost',
  'refrigerateurs-photo-175': 'Réfrigérateur Venezia M420N 420 L No Frost',
  'machines-a-cafe-photo-067': 'Machine à café expresso KOLN MK-718 20 bar',
  'machines-a-cafe-photo-068': 'Machine à café expresso KOLN MK-868 20 bar',
};
for (const product of data.products) {
  if (nameFixes[product.slug]) product.name = nameFixes[product.slug];
}

const copy = {
  'Aspirateurs': 'Pensé pour l’entretien des sols et des surfaces de la maison, ce modèle se choisit selon le type d’alimentation, les accessoires et le mode de collecte adaptés à votre usage.',
  'Autocuiseurs': 'Cet autocuiseur permet de préparer des plats mijotés en limitant le temps de cuisson. Vérifiez la capacité et les consignes d’utilisation correspondant à votre foyer.',
  'Barbecue électrique': 'Une solution de cuisson électrique pour préparer grillades et repas à la maison. Le format et les caractéristiques relevés sur la fiche permettent de comparer les variantes disponibles.',
  'Blenders': 'Pour mixer fruits, légumes et autres préparations selon les usages autorisés par le fabricant. La puissance, le volume du bol et les vitesses sont à comparer lorsqu’ils sont précisés sur la fiche.',
  'Broyeur alimentaire': 'Un appareil de broyage destiné à la préparation des ingrédients. Le type de broyage et la référence sont repris lorsqu’ils sont lisibles sur le visuel fourni.',
  'Chauffage': 'Un appareil conçu pour apporter un chauffage d’appoint dans une pièce. Avant utilisation, vérifiez le type d’alimentation, la puissance et les consignes de sécurité propres au modèle.',
  'Chauffe-eau': 'Ce chauffe-eau fournit de l’eau chaude pour les besoins du logement. La capacité, le mode de chauffe et la pose doivent correspondre au nombre de points d’eau et à l’installation existante.',
  'Climatiseur': 'Un équipement de climatisation destiné au confort thermique intérieur. Choisissez la puissance selon la surface et faites confirmer le type d’installation et les fonctions de la variante.',
  'Cuisinière': 'Une cuisinière réunissant une surface de cuisson et un four pour les repas du quotidien. Le nombre de foyers, les dimensions et le type d’énergie sont à vérifier pour votre cuisine.',
  'Distributeur d’eau': 'Ce distributeur facilite l’accès à l’eau au quotidien. La fiche indique les fonctions confirmées sur le visuel ; vérifiez le type de refroidissement et les formats de bouteilles compatibles.',
  'Four posable': 'Un four à poser pour cuire, réchauffer et dorer vos préparations sans encastrement. La capacité, les modes de cuisson et la température doivent être comparés selon vos habitudes.',
  'Hachoir': 'Un appareil compact destiné à hacher des ingrédients pour les préparations culinaires. Vérifiez la capacité du bol, les accessoires et les aliments compatibles avec le modèle.',
  'Hottes': 'Une hotte conçue pour évacuer ou filtrer les vapeurs de cuisson. Contrôlez la largeur, le mode d’évacuation et les dimensions disponibles au-dessus de votre plaque.',
  'Lave-linge': 'Un lave-linge destiné à l’entretien du linge à la maison. La capacité de lavage, le type de chargement et les programmes disponibles déterminent son adéquation à votre foyer.',
  'Lave-vaisselle': 'Un lave-vaisselle conçu pour nettoyer la vaisselle après les repas. Vérifiez le format, la capacité de couverts, les dimensions et les raccordements nécessaires avant l’installation.',
  'Machines à café': 'Cette machine prépare du café à domicile selon les fonctions indiquées pour sa référence. Vérifiez le type de café accepté, les boissons proposées et les consignes d’entretien.',
  'Machine à pâtes': 'Un appareil dédié à la préparation de pâtes maison. Les formats ou épaisseurs confirmés sur la fiche aident à choisir la variante adaptée à vos recettes.',
  'Réfrigérateurs': 'Un réfrigérateur destiné à conserver aliments et boissons. Comparez le volume utile, l’agencement, le nombre de portes et le système de froid selon l’espace disponible.',
  'Plaques de cuisson': 'Une plaque de cuisson à intégrer au plan de travail pour préparer plusieurs éléments d’un repas. Vérifiez le nombre de foyers, la largeur, le combustible et les dimensions de découpe.',
  'Presse-agrumes': 'Un presse-agrumes pour préparer des jus frais à partir d’agrumes. La référence et les caractéristiques indiquées sur le visuel permettent de distinguer les variantes de la gamme.',
  'Appareils à panini': 'Un appareil de cuisson de comptoir pour griller paninis et préparations adaptées. Vérifiez la puissance, les dimensions des plaques et les consignes de nettoyage.',
  'Robot pâtissier': 'Un robot pâtissier pour mélanger et travailler les préparations en cuisine. La capacité du bol, la puissance et les accessoires fournis sont les principaux critères à comparer.',
  'Réchaud à gaz': 'Un réchaud à gaz pour la cuisson sur brûleurs. Vérifiez le nombre de foyers, le type de gaz compatible, les dimensions et les précautions de raccordement.',
  'Réchaud électrique': 'Un réchaud électrique compact pour disposer d’un foyer de cuisson supplémentaire. Contrôlez la puissance, le nombre de plaques et les consignes électriques du modèle.',
  'Filtration d’eau': 'Un système de filtration destiné au traitement de l’eau au point d’utilisation. Le nombre d’étapes, les filtres compatibles et leur fréquence de remplacement sont à confirmer selon la référence.',
  'Téléviseurs': 'Un téléviseur pour regarder vos contenus à la maison. La diagonale, la définition, le système connecté et les prises disponibles sont indiqués lorsqu’ils sont confirmés sur la fiche.',
};

const detailKeys = /référence|capacité|puissance|pression|réservoir|foyers|largeur|surface|commandes|fonction|mode|type|filtre|alimentation|matériau|finition|volume|bol|accessoire|programmes|portes|froid|taille|tailles|écran|pouces|définition|connectivité|indice|pression maximale|minuteur|thermostat|usage|mouvement|vitesses|plaques|couvercle|code fabricant|préparation|technologie|plateforme|marque indiquée|configuration|caractéristiques visibles|garantie|éclairage|cuisson|vitesse|réglages|mobilité|commande indiquée|effet visuel|sécurité|porte indiquée|débit indiqué|tension|longueur du câble/i;
const generic = /comparez|vérifiez|à confirmer|caractéristiques non indiquées|caractéristiques .* restent à confirmer|prix, disponibilité|avant de choisir|avant achat|la photo fournie/i;

function makeDescription(product) {
  const existing = String(product.description || '').trim();
  const facts = Object.entries(product.specs || {})
    .filter(([key, value]) => detailKeys.test(key) && String(value).trim())
    .map(([key, value]) => `${key} : ${String(value).trim()}`);

  // Retain researched, product-specific copy; rebuild stock placeholder copy from verified fields.
  if (existing.length >= 190 && !generic.test(existing)) return existing;

  const categoryCopy = copy[product.category] || 'Un appareil électroménager destiné à faciliter les usages du quotidien. Consultez les caractéristiques confirmées et choisissez la variante correspondant à votre besoin.';
  const modelSentence = `${product.name} : ${categoryCopy}`;
  const factSentence = facts.length
    ? `Détails confirmés pour cette référence : ${facts.join(' ; ')}.`
    : 'Un appareil destiné à cet usage domestique, proposé sous la marque et la finition indiquées dans son nom. Demandez la référence exacte et la fiche technique du modèle disponible avant de finaliser votre choix.';
  const variantSentence = /références visibles/i.test(Object.keys(product.specs || {}).join(' '))
    ? 'Le visuel regroupe plusieurs références : confirmez la variante choisie avant la commande.'
    : '';
  return `${modelSentence} ${factSentence} ${variantSentence}`.trim();
}

for (const product of data.products) product.description = makeDescription(product);
fs.writeFileSync(path, zlib.gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 }));
console.log(`Descriptions mises à jour : ${data.products.length} fiches.`);

