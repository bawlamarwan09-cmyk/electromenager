import fs from "node:fs";
import zlib from "node:zlib";

const seedPath = new URL("../database/storefront.seed.json.gz", import.meta.url);

const replacements = {
  "chauffe-eau-photo-029": {
    image: "/images/catalogue-professional/bosch-junkers-w6-2b31.webp",
    alt: "Chauffe-eau à gaz Junkers Bosch W6-2B31 6 litres",
    source: {
      label: "Marjane Mall — Junkers Bosch W6-2B31 6 L",
      url: "https://www.marjanemall.ma/p/bosch-junker-chauffe-eau-a-gaz-6l-allumage-electronique-w6-2b31-abbb33601120141489",
    },
  },
  "chauffe-eau-photo-035": {
    image: "/images/catalogue-professional/bosch-tronic-2000-t.webp",
    alt: "Chauffe-eau électrique Bosch Tronic 2000 T 30 litres",
    source: {
      label: "Bosch Home Comfort — Tronic 2000 T 30 L",
      url: "https://www.bosch-homecomfort.com/ma/fr/ocs/tronic-2000-t-1223264-p/",
    },
  },
  "chauffe-eau-photo-042": {
    image: "/images/catalogue-professional/bosch-tronic-2000-t.webp",
    alt: "Chauffe-eau électrique Bosch Tronic 2000 T 50 litres",
    source: {
      label: "Bosch Home Comfort — Tronic 2000 T 50 L",
      url: "https://www.bosch-homecomfort.com/ma/fr/ocs/tronic-2000-t-1223264-p/",
    },
  },
  "broyeurs-alimentaires-photo-153": {
    image: "/images/catalogue-professional/garyton-grt-k.jpg",
    alt: "Broyeur alimentaire professionnel série GRT K",
    source: {
      label: "Fabricant Garyton — série GRT K",
      url: "https://www.garyton.com/grt-350-k-product/",
    },
  },
  "broyeurs-alimentaires-photo-154": {
    image: "/images/catalogue-professional/garyton-grt-a.jpg",
    alt: "Broyeur alimentaire professionnel série GRT A",
    source: {
      label: "Fabricant Garyton — série GRT A",
      url: "https://www.garyton.com/grt-400a-k-product/",
    },
  },
  "televiseurs-photo-108": {
    image: "/images/catalogue-professional/hisense-32a4k.webp",
    alt: "Téléviseur Hisense A4 32 pouces",
    source: {
      label: "Hisense — téléviseur A4 32 pouces",
      url: "https://hisense.com.uy/productos/tv/smart-tv-hd-32a4k/",
    },
  },
  "televiseurs-photo-197": {
    image: "/images/catalogue-professional/lg-55ua73.webp",
    alt: "Téléviseur LG UA73 55 pouces UHD AI",
    source: {
      label: "LG — téléviseur UA73 55 pouces",
      url: "https://www.lg.com/ma/tv-barres-de-son/tv-uhd-4k/55ua73006la/",
    },
  },
  "televiseurs-photo-103": {
    image: "/images/catalogue-professional/lg-43lm6300.webp",
    alt: "Téléviseur LG 43LM6300 43 pouces",
    source: {
      label: "LG — téléviseur 43LM6300 43 pouces",
      url: "https://www.lg.com/uk/tvs-soundbars/smart-tvs/43lm6300pla/",
    },
  },
  "televiseurs-photo-195": {
    image: "/images/catalogue-professional/lg-43lm6300.webp",
    alt: "Téléviseur LG 43LM6300 43 pouces",
    source: {
      label: "LG — téléviseur 43LM6300 43 pouces",
      url: "https://www.lg.com/uk/tvs-soundbars/smart-tvs/43lm6300pla/",
    },
  },
  "distributeurs-eau-photo-191": {
    image: "/images/catalogue-professional/venezia-fj-wd-202rf.jpg",
    alt: "Distributeur d’eau Venezia FJ-WD-202RF avec réfrigérateur",
    source: {
      label: "DarPlus — Venezia FJ-WD-202RF",
      url: "https://darplus.ma/shop/page/7/?orderby=date",
    },
  },
  "hottes-photo-074": {
    image: "/images/catalogue-professional/venezia-dk6-611x.webp",
    alt: "Hotte Venezia DK6-611X 60 cm inox",
    source: {
      label: "Electrokoban — Venezia DK6-611X",
      url: "https://electrokoban.ma/product/hotte-venezia-60cm-dk6-611x/",
    },
  },
  "televiseurs-photo-204": {
    image: "/images/catalogue-professional/techvision-32-qled-4.webp",
    alt: "Téléviseur TECHVISION QLED AI 32 pouces Android 15",
    gallery: [
      {
        url: "/images/catalogue-professional/techvision-32-qled-4.webp",
        alt: "Téléviseur TECHVISION QLED AI 32 pouces — vue produit",
      },
      {
        url: "/images/catalogue-professional/techvision-32-qled-2.webp",
        alt: "Téléviseur TECHVISION QLED AI 32 pouces — dimensions et télécommandes",
      },
      {
        url: "/images/catalogue-professional/techvision-32-qled-3.webp",
        alt: "Téléviseur TECHVISION QLED AI 32 pouces — processeur AI",
      },
    ],
    source: {
      label: "Marjane Mall — TECHVISION QLED AI 32 pouces",
      url: "https://www.marjanemall.ma/p/techvision-smart-tv-qled-ai-32-pouces-android-15-dolby-audio-processeur-ia-double-telecommande-c450b10007160944679",
    },
  },
  "machines-a-laver-photo-016": {
    image: "/images/catalogue-professional/goldenstar-xpb105-0690.webp",
    alt: "Machine à laver Goldenstar XPB105-0690",
    source: {
      label: "Jumia Maroc — Goldenstar XPB105-0690",
      url: "https://www.jumia.ma/goldenstar-machine-a-laver-xpb105-0690-design-panorama-moteur-efficace-volume-5.5-kg-capacite-10.5-kg-68343456.html",
    },
  },
  "machines-a-laver-photo-020": {
    image: "/images/catalogue-professional/goldenstar-xpb105-0690.webp",
    alt: "Machine à laver Goldenstar XPB105-0690",
    source: {
      label: "Jumia Maroc — Goldenstar XPB105-0690",
      url: "https://www.jumia.ma/goldenstar-machine-a-laver-xpb105-0690-design-panorama-moteur-efficace-volume-5.5-kg-capacite-10.5-kg-68343456.html",
    },
  },
  "machines-a-laver-photo-015": {
    image: "/images/catalogue-professional/goldenstar-xpb150-2090.jpg",
    alt: "Machine à laver semi-automatique Goldenstar XPB150-2090",
    source: {
      label: "Darti — Goldenstar XPB150-2090",
      url: "https://darti.ma/produit/machine-a-laver-goldenstar-15kg-semi-automatique-xpb150-2090-cuve-inox/",
    },
  },
  "machines-a-laver-photo-022": {
    image: "/images/catalogue-professional/kglg-xpb120-kq120.jpg",
    alt: "Machine à laver semi-automatique KGLG XPB120-KQ120 12 kg",
    source: {
      label: "Darti — KGLG XPB120-KQ120",
      url: "https://darti.ma/produit/machine-a-laver-semi-auto-kglg-12kg-inox-xpb120-kq-120/",
    },
  },
  "fours-posables-photo-059": {
    image: "/images/catalogue-professional/itimat-i60ttfl.webp",
    alt: "Four posable Itimat Double Glass Turbo Fan",
    source: {
      label: "La Gangha — Itimat Double Glass Turbo Fan I-60TTFL",
      url: "https://www.lagangha.com/cocina/2951-horno-itimat-sobremesa-doble-cristal-turbo-fan-60l-producto-nuevo.html",
    },
  },
  "televiseurs-photo-202": {
    image: "/images/catalogue-professional/koln-43-android.webp",
    alt: "Téléviseur KOLN 43 pouces Smart TV Android",
    source: {
      label: "Marjane Mall — KOLN Smart TV 43 pouces Android",
      url: "https://www.marjanemall.ma/p/smart-tv-43-android-14-fhd-recepteur-integre-tnt-hdmi-usb-ac0d99902610125252",
    },
  },
  "televiseurs-photo-203": {
    image: "/images/catalogue-professional/recson-43-android14.webp",
    alt: "Téléviseur RECSON 43 pouces Smart TV Android 14",
    gallery: [
      {
        url: "/images/catalogue-professional/recson-43-android14.webp",
        alt: "Téléviseur RECSON 43 pouces — vue produit",
      },
      {
        url: "/images/catalogue-professional/recson-43-lifestyle.webp",
        alt: "Téléviseur RECSON 43 pouces — mise en situation",
      },
    ],
    source: {
      label: "Marjane Mall — RECSON Smart TV 43 pouces Android 14",
      url: "https://www.marjanemall.ma/p/smart-tv-43-recson-android-14-fhd-recepteur-et-tnt-aabhf55416",
    },
  },
  "televiseurs-photo-106": {
    image: "/images/catalogue-professional/starvision-43-android14.webp",
    alt: "Téléviseur Star Vision 43 pouces Full HD Android 14",
    gallery: [
      {
        url: "/images/catalogue-professional/starvision-43-android14.webp",
        alt: "Téléviseur Star Vision 43 pouces — visuel principal",
      },
      {
        url: "/images/catalogue-professional/starvision-43-product.webp",
        alt: "Téléviseur Star Vision 43 pouces — vue produit",
      },
    ],
    source: {
      label: "Marjane Mall — Star Vision Smart TV 43 pouces Android 14",
      url: "https://www.marjanemall.ma/p/smart-tv-star-vision-43-full-hd-android-14-wi-fi-bluetooth-tuner-satellite-tnt-integre-abbb30462210101834",
    },
  },
  "televiseurs-photo-109": {
    image: "/images/catalogue-professional/starvision-43-android14.webp",
    alt: "Téléviseur Star Vision 43 pouces Full HD Android 14",
    gallery: [
      {
        url: "/images/catalogue-professional/starvision-43-android14.webp",
        alt: "Téléviseur Star Vision 43 pouces — visuel principal",
      },
      {
        url: "/images/catalogue-professional/starvision-43-product.webp",
        alt: "Téléviseur Star Vision 43 pouces — vue produit",
      },
    ],
    source: {
      label: "Marjane Mall — Star Vision Smart TV 43 pouces Android 14",
      url: "https://www.marjanemall.ma/p/smart-tv-star-vision-43-full-hd-android-14-wi-fi-bluetooth-tuner-satellite-tnt-integre-abbb30462210101834",
    },
  },
  "televiseurs-photo-199": {
    image: "/images/catalogue-professional/starvision-43-android14.webp",
    alt: "Téléviseur Star Vision 43 pouces Full HD Android 14",
    gallery: [
      {
        url: "/images/catalogue-professional/starvision-43-android14.webp",
        alt: "Téléviseur Star Vision 43 pouces — visuel principal",
      },
      {
        url: "/images/catalogue-professional/starvision-43-product.webp",
        alt: "Téléviseur Star Vision 43 pouces — vue produit",
      },
    ],
    source: {
      label: "Marjane Mall — Star Vision Smart TV 43 pouces Android 14",
      url: "https://www.marjanemall.ma/p/smart-tv-star-vision-43-full-hd-android-14-wi-fi-bluetooth-tuner-satellite-tnt-integre-abbb30462210101834",
    },
  },
  "televiseurs-photo-198": {
    image: "/images/catalogue-professional/techvision-65-qled.webp",
    alt: "Téléviseur TECHVISION 65 pouces QLED 4K Android 15",
    gallery: [
      {
        url: "/images/catalogue-professional/techvision-65-qled.webp",
        alt: "Téléviseur TECHVISION 65 pouces — vue de face",
      },
      {
        url: "/images/catalogue-professional/techvision-65-qled-side.webp",
        alt: "Téléviseur TECHVISION 65 pouces — vue latérale",
      },
    ],
    source: {
      label: "TECHVISION — TV-F65-QLED 65 pouces Android 15",
      url: "https://www.techvisiion.com/pages/tv-frameless-65",
    },
  },
  "aspirateurs-photo-188": {
    image: "/images/catalogue-professional/best-mark-asp120.webp",
    alt: "Aspirateur balai Best Mark ASP120 1200 W",
    source: {
      label: "Photo exacte fournie — visuel studio retravaillé",
      url: "/images/catalogue-real/photo-188.webp",
    },
  },
  "machines-a-laver-photo-005": {
    image: "/images/catalogue-professional/fresh-wm-9000tl.webp",
    alt: "Lave-linge top Fresh WM-9000TL",
    source: {
      label: "Photo exacte fournie — visuel studio retravaillé",
      url: "/images/catalogue-real/photo-005.webp",
    },
  },
  "machines-a-laver-photo-011": {
    image: "/images/catalogue-professional/fresh-wm-6800tl.webp",
    alt: "Lave-linge top Fresh WM-6800TL",
    source: {
      label: "Photo exacte fournie — visuel studio retravaillé",
      url: "/images/catalogue-real/photo-011.webp",
    },
  },
  "machines-a-laver-photo-018": {
    image: "/images/catalogue-professional/general-tecnomatic-xpb-9000sta.webp",
    alt: "Lave-linge semi-automatique General Tecnomatic XPB-9000STA",
    source: {
      label: "Photo exacte fournie — visuel studio retravaillé",
      url: "/images/catalogue-real/photo-018.webp",
    },
  },
  "machines-a-laver-photo-007": {
    image: "/images/catalogue-professional/general-tecnomatic-xqb100.webp",
    alt: "Lave-linge top General Tecnomatic XQB100",
    source: {
      label: "Photo exacte fournie — visuel studio retravaillé",
      url: "/images/catalogue-real/photo-007.webp",
    },
  },
  "machines-a-laver-photo-012": {
    image: "/images/catalogue-professional/general-tecnomatic-xqb80.webp",
    alt: "Lave-linge top General Tecnomatic XQB80",
    source: {
      label: "Photo exacte fournie — visuel studio retravaillé",
      url: "/images/catalogue-real/photo-012.webp",
    },
  },
  "machines-a-laver-photo-004": {
    image: "/images/catalogue-professional/siera-mtl100e04.webp",
    alt: "Lave-linge top Siera MTL100E04",
    source: { label: "Photo exacte fournie — visuel studio retravaillé", url: "/images/catalogue-real/photo-004.webp" },
  },
  "machines-a-laver-photo-008": {
    image: "/images/catalogue-professional/wa-9k04pl-p.webp",
    alt: "Lave-linge top WA-9K04PL-P",
    source: { label: "Photo exacte fournie — visuel studio retravaillé", url: "/images/catalogue-real/photo-008.webp" },
  },
  "machines-a-laver-photo-010": {
    image: "/images/catalogue-professional/goldenstar-pink-top.webp",
    alt: "Lave-linge top Goldenstar rose avec couvercle décor architectural",
    source: { label: "Photo exacte fournie — visuel studio retravaillé", url: "/images/catalogue-real/photo-010.webp" },
  },
  "machines-a-laver-photo-013": {
    image: "/images/catalogue-professional/siera-single-tub.webp",
    alt: "Machine à laver mono-cuve Siera",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-013.webp" },
  },
  "machines-a-laver-photo-014": {
    image: "/images/catalogue-professional/national-falcons-twin-tub.webp",
    alt: "Machine à laver double cuve National Falcons",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-014.webp" },
  },
  "machines-a-laver-photo-017": {
    image: "/images/catalogue-professional/goldenstar-xpb150-2170.webp",
    alt: "Machine à laver double cuve Goldenstar XPB150-2170",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-017.webp" },
  },
  "machines-a-laver-photo-021": {
    image: "/images/catalogue-professional/kglg-xpb145-kq145.webp",
    alt: "Machine à laver double cuve KGLG XPB145-KQ145 14,5 kg",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-021.webp" },
  },
  "chauffe-eau-photo-045": {
    image: "/images/catalogue-professional/roch-rwh-50l-h.webp",
    alt: "Chauffe-eau électrique Roch RWH-50L-H 50 litres",
    source: { label: "Electro Bayti — Roch RWH-50L-H, photo détourée", url: "https://electrobayti.ma/roch-chauffe-eau-electrique-capacite-50-l/" },
  },
  "chauffe-eau-photo-130": {
    image: "/images/catalogue-professional/venezia-water-heater-thermometer.webp",
    alt: "Chauffe-eau électrique Venezia avec thermomètre",
    source: { label: "Visuel exact fourni — produit détouré", url: "/images/catalogue-real/photo-130.webp" },
  },
  "chauffe-eau-photo-127": {
    image: "/images/catalogue-professional/venezia-water-heater-digital.webp",
    alt: "Chauffe-eau électrique Venezia avec écran digital",
    source: { label: "Visuel exact fourni — produit détouré", url: "/images/catalogue-real/photo-127.webp" },
  },
  "refrigerateurs-photo-167": {
    image: "/images/catalogue-professional/venezia-mini-fridges.webp",
    alt: "Réfrigérateurs compacts deux portes Venezia",
    source: { label: "Visuel exact fourni — produits détourés", url: "/images/catalogue-real/photo-167.webp" },
  },
  "refrigerateurs-photo-173": {
    image: "/images/catalogue-professional/venezia-m480n.webp",
    alt: "Réfrigérateur Venezia M480N deux portes No Frost",
    source: { label: "Visuel exact fourni — produit détouré", url: "/images/catalogue-real/photo-173.webp" },
  },
  "refrigerateurs-photo-170": {
    image: "/images/catalogue-professional/venezia-nofrost-fridges.webp",
    alt: "Réfrigérateurs deux portes No Frost Venezia",
    source: { label: "Visuel exact fourni — produits détourés", url: "/images/catalogue-real/photo-170.webp" },
  },
  "mixeurs-plongeants-photo-047": {
    image: "/images/catalogue-professional/eau-purea-blue.webp",
    alt: "Système de filtration par osmose inverse Eau-Puréa avec pompe",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-047.webp" },
  },
  "mixeurs-plongeants-photo-099": {
    image: "/images/catalogue-professional/eau-purea-red.webp",
    alt: "Système de filtration par osmose inverse Eau-Puréa avec pompe",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-099.webp" },
  },
  "televiseurs-photo-205": {
    image: "/images/catalogue-professional/koln-kh32sm.webp",
    alt: "Téléviseur KOLN KH32SM 32 pouces HD Android 14",
    source: { label: "Emballage exact fourni — visuel produit détouré", url: "/images/catalogue-real/photo-205.webp" },
  },
  "televiseurs-photo-196": {
    image: "/images/catalogue-professional/recson-50-0515206.webp",
    alt: "Téléviseur RECSON 0515206 Google TV 50 pouces",
    source: { label: "Emballage exact fourni — visuel produit détouré", url: "/images/catalogue-real/photo-196.webp" },
  },
  "blenders-photo-101": {
    image: "/images/catalogue-professional/venezia-hc100.webp",
    alt: "Blender multifonction Venezia HC-100 avec accessoires",
    source: { label: "Emballage exact fourni — visuel produit reconstruit", url: "/images/catalogue-real/photo-101.webp" },
  },
  "plaques-de-cuisson-photo-085": {
    image: "/images/catalogue-professional/activechef-h4-60b1.webp",
    alt: "Plaque de cuisson gaz Active Chef H4-60B1 quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-085.webp" },
  },
  "plaques-de-cuisson-photo-086": {
    image: "/images/catalogue-professional/activechef-h4-60b1.webp",
    alt: "Plaque de cuisson gaz Active Chef H4-60B1 quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-086.webp" },
  },
  "plaques-de-cuisson-photo-081": {
    image: "/images/catalogue-professional/activechef-h4-60es3.webp",
    alt: "Plaque de cuisson gaz Active Chef H4-60ES3 quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-081.webp" },
  },
  "plaques-de-cuisson-photo-083": {
    image: "/images/catalogue-professional/activechef-h4-60r.webp",
    alt: "Plaque de cuisson gaz Active Chef H4-60R quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-083.webp" },
  },
  "plaques-de-cuisson-photo-078": {
    image: "/images/catalogue-professional/activechef-h4-70bd3-2t.webp",
    alt: "Plaque de cuisson gaz Active Chef H4-70BD3-2T quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-078.webp" },
  },
  "plaques-de-cuisson-photo-084": {
    image: "/images/catalogue-professional/activechef-h5-70d2.webp",
    alt: "Plaque de cuisson gaz Active Chef H5-70D2 cinq feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-084.webp" },
  },
  "plaques-de-cuisson-photo-077": {
    image: "/images/catalogue-professional/kenz-lg917.webp",
    alt: "Plaque de cuisson gaz Kenz LG-917 quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-077.webp" },
  },
  "plaques-de-cuisson-photo-080": {
    image: "/images/catalogue-professional/maclay-e64001.webp",
    alt: "Plaque de cuisson gaz Maclay E-64001 quatre feux",
    source: { label: "Référence et schéma exacts fournis — visuel produit reconstruit", url: "/images/catalogue-real/photo-080.webp" },
  },
  "plaques-de-cuisson-photo-088": {
    image: "/images/catalogue-professional/activechef-hob-assortment.webp",
    alt: "Plaques de cuisson gaz Active Chef série H5",
    source: { label: "Références et schémas exacts fournis — visuels produits reconstruits", url: "/images/catalogue-real/photo-088.webp" },
  },
  "plaques-de-cuisson-photo-030": {
    image: "/images/catalogue-professional/venezia-hob-assortment.webp",
    alt: "Plaques de cuisson gaz encastrables Venezia",
    source: { label: "Emballages exacts fournis — visuels produits reconstruits", url: "/images/catalogue-real/photo-030.webp" },
  },
  "rechauds-electriques-photo-126": {
    image: "/images/catalogue-professional/koln-double-hotplates.webp",
    alt: "Réchauds électriques doubles KOLN",
    source: { label: "Visuel exact fourni — produits détourés", url: "/images/catalogue-real/photo-126.webp" },
  },
  "rechauds-electriques-photo-135": {
    image: "/images/catalogue-professional/koln-single-hotplates.webp",
    alt: "Réchauds électriques simples KOLN",
    source: { label: "Visuel exact fourni — produits détourés", url: "/images/catalogue-real/photo-135.webp" },
  },
};

const seed = JSON.parse(zlib.gunzipSync(fs.readFileSync(seedPath)));
let updated = 0;

for (const product of seed.products) {
  const replacement = replacements[product.slug];
  if (!replacement) continue;

  product.image = replacement.image;
  product.images = replacement.gallery ?? [{ url: replacement.image, alt: replacement.alt }];
  product.sources = [
    ...(product.sources ?? []).filter((source) => source.url !== replacement.source.url),
    replacement.source,
  ];
  updated += 1;
}

fs.writeFileSync(seedPath, zlib.gzipSync(`${JSON.stringify(seed)}\n`, { level: 9 }));
console.log(`Applied ${updated} verified professional product images.`);
