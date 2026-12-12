import tvSeo from './tv-seo.json';
import catalogueTitles from './catalogue-titles.json';
import {legacyProductSlug,publicProductSlug} from './tv-slugs';
export type Product = { availability:'in_stock'|'out_of_stock'|'unconfirmed'; isDemo:boolean; sources:{url:string;label:string}[]; images:{url:string;alt:string}[]; slug:string; name:string; category:string; family:string; brand:string;
  price:number|null; originalPrice:number|null; discount:number; image:string; description:string; specs:Record<string,string> };
export const money = (price:number|null) => price === null ? 'Prix sur demande' : new Intl.NumberFormat('fr-MA').format(price)+' DH';

export function tvProductSeo(product: {slug:string;name:string;family:string}) {
  const entry=(tvSeo as Record<string,{previous:string;name:string;title:string;aliases?:string[]}>)[legacyProductSlug(product.slug)];
  return product.family==='televiseurs' && entry && (product.name===entry.previous || product.name===entry.name || entry.aliases?.includes(product.name)) ? entry : undefined;
}

export function catalogueProductSeo(product: {slug:string;name:string;family:string}) {
  const entry=(catalogueTitles as Record<string,{previous:string;name:string;title:string;family:string;aliases?:string[]}>)[legacyProductSlug(product.slug)];
  return entry && product.family===entry.family && (product.name===entry.previous || product.name===entry.name || entry.aliases?.includes(product.name)) ? entry : undefined;
}

export function publicCatalogue<T extends {families:{slug:string}[];products:{family:string;slug:string;name:string}[]}>(data:T):T {
  return {
    ...data,
    families:data.families.filter(family=>family.slug!=='bouilloires'||data.products.some(product=>product.family===family.slug)),
    products:data.products.map(product=>{const entry=tvProductSeo(product)||catalogueProductSeo(product);return {...product,slug:publicProductSlug(product.slug),...(entry?{name:entry.name}:{}),...(legacyProductSlug(product.slug)==='plaques-de-cuisson-photo-120'&&entry?{description:'Plaque de cuisson à gaz Venezia RCEI-46013S-INOX : le visuel fourni identifie une surface inox, quatre brûleurs et des commandes frontales. Vérifiez les dimensions de découpe, le type de gaz et les raccordements avant commande.',specs:{...(product as unknown as Product).specs,'Référence constructeur':'RCEI-46013S-INOX','Foyers visibles':'4 brûleurs','Finition visible':'Inox'}}:{})}}),
  };
}
