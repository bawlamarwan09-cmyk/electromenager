import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const pairs=Object.entries(JSON.parse(readFileSync(resolve(import.meta.dirname,'../../lib/tv-slugs.json'),'utf8')) as Record<string,string>);
const forward=new Map(pairs),reverse=new Map(pairs.map(([oldSlug,newSlug])=>[newSlug,oldSlug]));
export const publicProductSlug=(slug:string)=>forward.get(slug)||slug;
export const legacyProductSlug=(slug:string)=>reverse.get(slug)||slug;
