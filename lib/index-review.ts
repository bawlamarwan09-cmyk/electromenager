import {legacyProductSlug} from './tv-slugs';
import type {Product} from './catalogue-utils';
// Decisions grounded in original catalogue photographs and the live catalogue, 2026-12-02.
type Decision={brand:string;family:string;ref?:string;kind:'selection'|'series';note:string};
export const indexReview:Record<string,Decision>={
 "blenders-photo-101": {brand:"venezia",family:"broyeurs-alimentaires",ref:"HC-100",kind:"selection",note:"Moulin à épices Venezia HC-100 identifié sur l’emballage fourni. Capacité, puissance et prix à confirmer avant commande."},
  "machines-a-laver-photo-017": {
    "brand": "goldenstar",
    "family": "machines-a-laver",
    "ref": "XPB150-2170",
    "kind": "selection",
    "note": "Référence relevée sur l’emballage. La capacité exacte et le visuel du modèle livré restent à confirmer."
  },
  "chauffe-eau-photo-035": {
    "brand": "junkers-bosch",
    "family": "chauffe-eau",
    "ref": "Tronic 30",
    "kind": "selection",
    "note": "Le carton identifie la gamme Tronic et une capacité de 30 L. La sous-série et la référence constructeur complète restent à confirmer."
  },
  "chauffe-eau-photo-042": {
    "brand": "junkers-bosch",
    "family": "chauffe-eau",
    "ref": "Tronic 50",
    "kind": "selection",
    "note": "Le carton identifie la gamme Tronic et une capacité de 50 L. La sous-série et la référence constructeur complète restent à confirmer."
  },
  "hottes-photo-074": {
    "brand": "venezia",
    "family": "hottes",
    "ref": "DK6",
    "kind": "selection",
    "note": "Hotte de la gamme DK6, largeur 60 cm indiquée sur le carton. Le suffixe technique, le débit et les dimensions de pose sont à confirmer."
  },
  "plaques-de-cuisson-photo-078": {
    "brand": "active-chef",
    "family": "plaques-de-cuisson",
    "ref": "H4-70BD3-2T",
    "kind": "selection",
    "note": "Référence et schéma de cuisson relevés sur le carton. Les dimensions de découpe et raccordements sont à confirmer."
  },
  "televiseurs-photo-108": {
    "brand": "hisense",
    "family": "televiseurs",
    "ref": "A4",
    "kind": "selection",
    "note": "Gamme A4 de 32 pouces identifiée dans le catalogue. Le suffixe exact et les fonctions du téléviseur livré restent à confirmer."
  },
  "televiseurs-photo-197": {
    "brand": "lg",
    "family": "televiseurs",
    "ref": "UA73",
    "kind": "selection",
    "note": "Gamme LG UA73 de 55 pouces identifiée sur l’emballage. Le suffixe complet et les fonctions exactes restent à confirmer."
  },
  "plaques-de-cuisson-photo-136": {
    "brand": "maclay",
    "family": "plaques-de-cuisson",
    "kind": "selection",
    "note": "Configuration à cinq brûleurs avec grand brûleur central et grilles séparées, distinguée par la photo originale."
  },
  "plaques-de-cuisson-photo-137": {
    "brand": "maclay",
    "family": "plaques-de-cuisson",
    "kind": "selection",
    "note": "Configuration à cinq brûleurs avec grand brûleur à droite, distinguée par la photo originale."
  },
  "plaques-de-cuisson-photo-140": {
    "brand": "maclay",
    "family": "plaques-de-cuisson",
    "kind": "selection",
    "note": "Configuration à cinq brûleurs avec grand brûleur central et grille centrale étendue, distinguée par la photo originale."
  },
  "chauffe-eau-photo-127": {
    "brand": "venezia",
    "family": "chauffe-eau",
    "ref": "CHFELEC100L-VNZ-DIG / CHFELEC-50L-VNZ-DIG / CHFELEC-80L-VNZ-DIG",
    "kind": "series",
    "note": "Série digitale de 50, 80 et 100 L identifiée sur le visuel. Choisissez la référence avant le devis."
  },
  "chauffe-eau-photo-130": {
    "brand": "venezia",
    "family": "chauffe-eau",
    "ref": "CHFELEC-30L-VNZ-2026 / CHFELEC-50L-VNZ-2026 / CHFELEC-80L-VNZ-2026 / CHFELEC-100L-VNZ-2026",
    "kind": "series",
    "note": "Série avec thermomètre en 30, 50, 80 et 100 L. Les caractéristiques de chaque capacité sont à confirmer."
  },
  "refrigerateurs-photo-167": {
    "brand": "venezia",
    "family": "refrigerateurs",
    "ref": "MINB2P-BCD-1098A / MINB2P-BCD-1088A",
    "kind": "series",
    "note": "Deux mini-réfrigérateurs à deux portes identifiés sur le visuel. Comparez leurs références et demandez les volumes utiles."
  },
  "refrigerateurs-photo-170": {
    "brand": "venezia",
    "family": "refrigerateurs",
    "ref": "RFR2PNF-DS420N / RFR2PNF-DS480N / RFR2PNF-DS520N",
    "kind": "series",
    "note": "Trois références No Frost identifiées sur le visuel, sans attribuer de volume en litres à partir du seul nom du modèle."
  },
  "plaques-de-cuisson-photo-088": {
    "brand": "active-chef",
    "family": "plaques-de-cuisson",
    "ref": "H5-70BD3S / H5-70E2B / H5-70B6S",
    "kind": "series",
    "note": "Trois références distinctes identifiées sur les cartons. Les dimensions et configurations exactes sont à vérifier pour chaque référence."
  },
  "robots-patissiers-photo-023": {
    "brand": "regal",
    "family": "robots-patissiers",
    "ref": "BT1448DSV / BT1448DR",
    "kind": "series",
    "note": "Deux références BT1448 indiquées, bol 9 L et puissance 1 600 W annoncés. La finition et le contenu exact de chaque variante sont à confirmer."
  },
  "rechauds-electriques-photo-126": {
    "brand": "koln",
    "family": "rechauds-electriques",
    "ref": "RCPM-DL-050 / RCPM-DL-010 / RCPM-DL-030",
    "kind": "series",
    "note": "Trois références de réchauds doubles sur le visuel. Vérifiez la configuration des foyers et la puissance du modèle choisi."
  },
  "rechauds-electriques-photo-135": {
    "brand": "koln",
    "family": "rechauds-electriques",
    "ref": "RCPM-DL-040 / RCPM-DL-020",
    "kind": "series",
    "note": "Deux références de réchauds simples sur le visuel, avec des types de foyers différents. Confirmez votre référence et sa puissance."
  },
  "fours-posables-photo-057": {
    "brand": "venezia",
    "family": "fours-posables",
    "ref": "F035",
    "kind": "selection",
    "note": "Le carton vert Venezia F035 annonce 35 L et 1 300 W. Demandez les dimensions, la plage de température et les accessoires inclus."
  },
  "cuisinieres-photo-110": {
    "brand": "venezia",
    "family": "cuisinieres",
    "kind": "selection",
    "note": "La photo originale montre une cuisinière Venezia à quatre brûleurs avec four, finition inox et commandes frontales. Vérifiez les dimensions, le type de raccordement et les fonctions du four avant commande."
  }
};
export const reviewedBrandAdvice:Record<string,string>={
 "e-genial/bouilloires":"La bouilloire E.GENIAL DE-200 du catalogue possède une capacité annoncée de 2 L et une puissance indiquée de 1 500 à 1 750 W. Comparez sa capacité à la quantité d’eau dont vous avez besoin, vérifiez les dimensions de 20,5 × 16,5 × 23,1 cm et respectez le niveau maximal de remplissage. Son emballage indique un arrêt automatique et une protection contre la surchauffe. Le prix, la disponibilité et la garantie sont confirmés avant commande.",
  "bonomi/appareils-a-panini": "Pour un presse-panini Bonomi, vérifiez la surface des plaques, leur revêtement et la puissance indiquée. Demandez les dimensions utiles et les modalités de nettoyage avant de choisir.",
  "bonomi/robots-patissiers": "Pour un robot pâtissier Bonomi, comparez la capacité du bol avec vos quantités habituelles de pâte. Vérifiez les accessoires, la durée de fonctionnement autorisée et la garantie.",
  "general-tecnomatic/robots-patissiers": "Pour un robot pâtissier General Tecnomatic, la capacité du bol et les accessoires sont essentiels. Demandez les quantités maximales de pâte, les vitesses disponibles et les conditions de garantie.",
  "koln/autocuiseurs": "Pour choisir un autocuiseur KOLN, comparez le volume utile, le matériau, les systèmes de sécurité et la compatibilité avec votre plaque. Respectez les niveaux de remplissage de la notice.",
  "maclay/cuisinieres": "Pour une cuisinière Maclay, mesurez la largeur disponible et comparez le nombre de brûleurs, le four et les raccordements. Faites confirmer les exigences de pose et les dispositifs de sécurité.",
  "maclay/rechauds-gaz": "Un réchaud à gaz Maclay se choisit selon le nombre de foyers, les dimensions et le type de gaz compatible. Vérifiez la ventilation et les conditions de raccordement avec un professionnel.",
  "venezia/distributeurs-eau": "Pour un distributeur d’eau Venezia, vérifiez les fonctions de distribution, le type de bonbonne et les dimensions. Demandez les caractéristiques du compartiment réfrigéré lorsqu’il est présent.",
  "venezia/hottes": "Pour une hotte Venezia, mesurez la largeur au-dessus de la plaque. Comparez le débit, le niveau sonore, les filtres et le mode évacuation ou recyclage. Vérifiez la distance de pose dans la notice.",
  "venezia/robots-patissiers": "Pour un robot pâtissier Venezia, choisissez le bol et les accessoires en fonction des quantités préparées. Vérifiez la capacité de pâte réellement autorisée, les vitesses et la garantie.",
  "lg/televiseurs": "Comparez les gammes LG 43LM63 de 43 pouces et UA73 de 55 pouces selon votre recul, les dimensions et la définition souhaitée. Les suffixes constructeur, les fonctions et la disponibilité doivent être confirmés avant commande.",
  "siera/machines-a-laver": "Comparez les capacités de lavage, les dimensions et le type de chargement. Notre catalogue identifie notamment le modèle Siera MTL100E04 ; demandez les caractéristiques de chaque appareil avant de choisir.",
  "techvision/refrigerateurs": "Pour choisir un réfrigérateur Techvision à deux portes, comparez le volume utile et la consommation annuelle indiqués sur son étiquette. Vérifiez les dimensions et la garantie avant commande.",
  "roch/refrigerateurs": "Les réfrigérateurs Roch se comparent selon le volume utile, les dimensions et la consommation indiquée. Demandez la référence et le prix du modèle disponible.",
  "goldenstar/refrigerateurs": "Pour choisir un réfrigérateur Goldenstar, vérifiez le volume de chaque compartiment, les dimensions et le système de froid. Demandez le prix de la référence disponible."
};
export function reviewedIndex(p:Product){
 const d=indexReview[legacyProductSlug(p.slug)];
 if(!d||p.brand!==d.brand||p.family!==d.family||!p.image||p.isDemo)return undefined;
 const ref=p.specs['Référence constructeur']||p.specs['Référence visible']||p.specs['Références visibles'];
 if(d.ref&&d.ref!==ref)return undefined;
 if(!p.sources.some(s=>s.url==='/images/catalogue-real/photo-'+legacyProductSlug(p.slug).match(/photo-(\d+)$/)?.[1]+'.webp'))return undefined;
 return d;
}

