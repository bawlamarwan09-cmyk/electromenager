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
    image: "/images/catalogue-professional/hisense-32a4k.jpg",
    alt: "Téléviseur Hisense A4 32 pouces",
    source: {
      label: "Hisense — téléviseur A4 32 pouces",
      url: "https://hisense.com.uy/productos/tv/smart-tv-hd-32a4k/",
    },
  },
  "televiseurs-photo-197": {
    image: "/images/catalogue-professional/lg-55ua73.jpeg",
    alt: "Téléviseur LG UA73 55 pouces UHD AI",
    source: {
      label: "LG — téléviseur UA73 55 pouces",
      url: "https://www.lg.com/ma/tv-barres-de-son/tv-uhd-4k/55ua73006la/",
    },
  },
  "televiseurs-photo-103": {
    image: "/images/catalogue-professional/lg-43lm6300.jpg",
    alt: "Téléviseur LG 43LM6300 43 pouces",
    source: {
      label: "LG — téléviseur 43LM6300 43 pouces",
      url: "https://www.lg.com/uk/tvs-soundbars/smart-tvs/43lm6300pla/",
    },
  },
  "televiseurs-photo-195": {
    image: "/images/catalogue-professional/lg-43lm6300.jpg",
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
