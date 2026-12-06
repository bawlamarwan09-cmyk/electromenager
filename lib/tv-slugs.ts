import redirects from './tv-slugs.json';
const forward=new Map(Object.entries(redirects));
const reverse=new Map(Object.entries(redirects).map(([oldSlug,newSlug])=>[newSlug,oldSlug]));
export const publicProductSlug=(slug:string)=>forward.get(slug)||slug;
export const legacyProductSlug=(slug:string)=>reverse.get(slug)||slug;
