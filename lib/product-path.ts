import canonicalMap from './product-canonicals.json';
import {legacyProductSlug,publicProductSlug} from './tv-slugs';
export const canonicalProductPath=(path:string)=>{
 const slug=path.match(/^\/produits\/([^/]+)\/$/)?.[1];
 if(!slug)return path;
 const original='/produits/'+legacyProductSlug(slug)+'/';
 const target=(canonicalMap as Record<string,string>)[original]||original;
 const targetSlug=target.match(/^\/produits\/([^/]+)\/$/)?.[1];
 return targetSlug?'/produits/'+publicProductSlug(targetSlug)+'/':target;
};
