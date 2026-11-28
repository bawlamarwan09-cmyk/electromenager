import type {Product} from './catalogue-utils';

const normalize=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const factValue=(value:string)=>normalize(value).replace(/(\d),(\d)/g,'$1.$2').replace(/\s+/g,'');
const usable=(value:string|undefined)=>Boolean(value?.trim())&&!/confirmer|inconn|non renseigne|indisponible|a preciser|non communique/.test(normalize(value||''));
export const modelReference=(p:Product)=>p.specs['Référence constructeur']||p.specs['Référence visible']||p.specs['Références visibles']||'';
const identified=(p:Product)=>p.brand!=='marque-a-confirmer'&&usable(modelReference(p))&&!/[\/;,]|\s(?:ou|et)\s/.test(modelReference(p));
const technical=(key:string)=>!/reference|code fabricant|photo|source|identifi|marque|categorie|modele/.test(normalize(key));
const identity=(p:Product)=>p.brand+':'+normalize(modelReference(p)).replace(/[^\p{L}\p{N}]/gu,'');

/** Show a comparison only for distinct identified models with meaningful shared facts. */
export function buildComparison(current:Product,candidates:Product[],eligible:(p:Product)=>boolean=()=>true){
 const none={items:[] as Product[],keys:[] as string[]};
 if(!identified(current)||!eligible(current))return none;
 const baseKeys=Object.keys(current.specs).filter(key=>technical(key)&&usable(current.specs[key]));
 const seen=new Set([identity(current)]);
 const ranked=candidates.filter(other=>other.slug!==current.slug&&other.family===current.family&&identified(other)&&eligible(other)).map(other=>({other,keys:baseKeys.filter(key=>usable(other.specs[key]))})).filter(({other,keys})=>keys.length>=2&&keys.some(key=>factValue(current.specs[key])!==factValue(other.specs[key]))).sort((a,b)=>b.keys.length-a.keys.length||Number(b.other.brand===current.brand)-Number(a.other.brand===current.brand)||a.other.slug.localeCompare(b.other.slug));
 const items:Product[]=[];let keys=baseKeys;
 for(const {other} of ranked){
  if(seen.has(identity(other)))continue;
  const shared=keys.filter(key=>usable(other.specs[key]));
  if(shared.length<2||![...items,other].every(item=>shared.some(key=>factValue(current.specs[key])!==factValue(item.specs[key]))))continue;
  items.push(other);seen.add(identity(other));keys=shared;
  if(items.length===2)break;
 }
 if(!items.length)return none;
 const different=keys.filter(key=>items.some(item=>factValue(item.specs[key])!==factValue(current.specs[key])));
 return {items,keys:[...different,...keys.filter(key=>!different.includes(key))].slice(0,4)};
}
