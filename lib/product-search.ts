import type {Product} from './catalogue-utils';

export const normalizeSearch = (value:string) => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

export function searchProducts(products:Product[], query:string, brands:Record<string,string>):Product[] {
 const tokens=normalizeSearch(query).split(/\s+/).filter(Boolean);
 // Never expose the shared catalogue array to in-place sorting by a view.
 if(!tokens.length)return [...products];
 return products.filter(product=>{
  const text=normalizeSearch([product.name,product.category,product.family,product.brand,brands[product.brand]||'',...Object.values(product.specs)].join(' '));
  const compact=text.replaceAll(' ','');
  return tokens.every(token=>text.includes(token)||compact.includes(token));
 });
}
