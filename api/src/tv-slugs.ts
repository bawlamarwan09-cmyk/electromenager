import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const load=(name:string)=>JSON.parse(readFileSync(resolve(import.meta.dirname,'../../lib',name),'utf8')) as Record<string,string>;
const pairs=Object.entries({...load('tv-slugs.json'),...load('catalogue-slugs.json')});
const forward=new Map(pairs),reverse=new Map(pairs.map(([oldSlug,newSlug])=>[newSlug,oldSlug]));
export const publicProductSlug=(slug:string)=>forward.get(slug)||slug;
export const legacyProductSlug=(slug:string)=>reverse.get(slug)||slug;
