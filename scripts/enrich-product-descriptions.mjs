import fs from 'node:fs';
import zlib from 'node:zlib';

const path = new URL('../database/storefront.seed.json.gz', import.meta.url);
const data = JSON.parse(zlib.gunzipSync(fs.readFileSync(path)));

// Specifications transcribed from the product packaging/photos. Keep this list
// limited to legible, unambiguous labels; do not infer performance figures.
const photoFacts = {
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
};
for (const product of data.products) {
  if (photoFacts[product.slug]) product.specs = { ...(product.specs || {}), ...photoFacts[product.slug] };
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

const detailKeys = /référence|capacité|puissance|pression|réservoir|foyers|largeur|surface|commandes|fonction|mode|type|filtre|alimentation|matériau|finition|volume|bol|accessoire|programmes|portes|froid|taille|tailles|écran|pouces|définition|connectivité|indice|pression maximale|minuteur|thermostat|usage|mouvement|vitesses|plaques|couvercle|code fabricant|préparation|technologie|plateforme|marque indiquée|configuration|caractéristiques visibles/i;
const generic = /comparez|vérifiez|à confirmer|caractéristiques non indiquées|caractéristiques .* restent à confirmer|prix, disponibilité|avant de choisir|avant achat/i;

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
    ? `Caractéristiques relevées pour cette fiche : ${facts.join(' ; ')}.`
    : 'La photo fournie permet d’identifier le produit, mais ne confirme pas de données techniques supplémentaires ; celles-ci doivent être vérifiées sur l’étiquette ou auprès du vendeur avant commande.';
  const variantSentence = /références visibles/i.test(Object.keys(product.specs || {}).join(' '))
    ? 'Le visuel regroupe plusieurs références : indiquez la variante souhaitée pour confirmer ses caractéristiques exactes.'
    : 'Les dimensions, la disponibilité et la garantie sont à confirmer pour la variante proposée.';
  return `${modelSentence} ${factSentence} ${variantSentence}`;
}

for (const product of data.products) product.description = makeDescription(product);
fs.writeFileSync(path, zlib.gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 }));
console.log(`Descriptions mises à jour : ${data.products.length} fiches.`);
