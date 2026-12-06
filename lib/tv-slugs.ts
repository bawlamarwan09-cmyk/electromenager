import tvRedirects from './tv-slugs.json';
import catalogueRedirects from './catalogue-slugs.json';
const redirects={...tvRedirects,...catalogueRedirects};
const forward=new Map(Object.entries(redirects));
const reverse=new Map(Object.entries(redirects).map(([oldSlug,newSlug])=>[newSlug,oldSlug]));
export const publicProductSlug=(slug:string)=>forward.get(slug)||slug;
export const legacyProductSlug=(slug:string)=>reverse.get(slug)||slug;
