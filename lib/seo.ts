import {reviewedIndex,reviewedBrandAdvice} from './index-review';
import {auditProductNotes} from './audit-product-notes';
import review from '@/database/imports/seo-catalogue-review.json';
import canonicalMap from './product-canonicals.json';
import type {Metadata} from 'next';
import {legacyProductSlug,publicProductSlug} from './tv-slugs';
import {tvProductSeo,type Product} from './catalogue-utils';
const preview='https://aura-volt-electromenager-demo.bawlamarwan09.chatgpt.site';
export const siteUrl=new URL(process.env.SITE_URL||preview).origin;
export const indexable=process.env.SEO_INDEXABLE==='1'&&Boolean(process.env.SITE_URL)&&!siteUrl.endsWith('.chatgpt.site')&&siteUrl.startsWith('https://');
export const absolute=(path:string)=>new URL(path,siteUrl).href;
// Keep the full visible title (including the root suffix) within the audit target.
const trimText=(value:string,max:number)=>{const clean=value.replace(/\s+/g,' ').trim();if(clean.length<=max)return clean;const cut=clean.slice(0,max-1);const boundary=cut.lastIndexOf(' ');return (boundary>max*.65?cut.slice(0,boundary):cut).replace(/[\s·:;,–—-]+$/,'')+'…'};
export function pageMeta(path:string,title:string,description:string,allow=true):Metadata{
 const brandSuffix=' | Aura Volt';
 const cleanTitle=title.replace(/\s*\|\s*Aura Volt$/i,'').trim();
 const fullTitle=trimText(cleanTitle,60-brandSuffix.length)+brandSuffix;
 const desc=trimText(description,160);
 return {title:{absolute:fullTitle},description:desc,alternates:{canonical:absolute(path)},robots:{index:indexable&&allow,follow:true},openGraph:{type:'website',locale:'fr_MA',siteName:'Aura Volt',url:absolute(path),title:fullTitle,description:desc},twitter:{card:'summary',title:fullTitle,description:desc}};
}
export const reference=(p:Product)=>p.specs['Référence constructeur']||p.specs['Référence visible']||p.specs['Références visibles'];
export const inventory=(p:Product)=>'AV-'+(legacyProductSlug(p.slug).match(/photo-(\d+)$/)?.[1]||legacyProductSlug(p.slug).slice(-16));
export const canonicalProductPath=(path:string)=>{
 const slug=path.match(/^\/produits\/([^/]+)\/$/)?.[1];
 if(!slug)return path;
 const original='/produits/'+legacyProductSlug(slug)+'/';
 const target=(canonicalMap as Record<string,string>)[original]||original;
 const targetSlug=target.match(/^\/produits\/([^/]+)\/$/)?.[1];
 return targetSlug?'/produits/'+publicProductSlug(targetSlug)+'/':target;
};
const incomplete=new Set([...review.multi_model_pages,...review.partial_reference_pages,...review.unknown_model_pages].map(p=>p.url));
export const productEligible=(p:Product)=>!p.isDemo&&p.brand!=='marque-a-confirmer'&&(Boolean(reviewedIndex(p))||((!auditProductNotes[legacyProductSlug(p.slug)]||Boolean(p.specs['Référence constructeur']))&&!incomplete.has('/produits/'+legacyProductSlug(p.slug)+'/')));
export function brandFamilyEligible(brand:string,family:string,items:Product[]){
 if(brand==='marque-a-confirmer')return false;
 const eligible=items.filter(p=>productEligible(p)&&canonicalProductPath('/produits/'+p.slug+'/')==='/produits/'+p.slug+'/');
 return eligible.length>1||(eligible.length===1&&Boolean(reviewedBrandAdvice[brand+'/'+family]));
}
export function productMeta(p:Product){
 const note=auditProductNotes[legacyProductSlug(p.slug)],ref=reference(p),code=inventory(p);
 if(p.family==='televiseurs'){
  const entry=tvProductSeo(p);
  const title=entry?.title||p.name+' – Maroc';
  const price=p.price===null?'Prix et disponibilité sur demande.':'Prix affiché : '+p.price+' DH. Disponibilité à confirmer.';
  return pageMeta(canonicalProductPath('/produits/'+p.slug+'/'),title,p.name+'. '+price+' Vente au détail et en gros au Maroc.',productEligible(p));
 }
 const suffix=' · '+code;
 const reviewed=reviewedIndex(p);
 const label=note?.label||(reviewed?.kind==='selection'&&ref&&!p.name.includes(ref)?p.name+' '+ref:p.name);
 const title=trimText(label,60-' | Aura Volt'.length-suffix.length)+suffix;
 // Prefer factual distinguishing specs; reserve space for the unique catalogue identifier.
 const priority=['Capacité indiquée','Capacité','Foyers','Consommation annuelle indiquée','Taille indiquée','Technologie indiquée','Plateforme indiquée','Type','Finition','Puissance indiquée','Puissance'];
 const specs=[...new Set(priority.map(k=>p.specs[k]).filter((v):v is string=>Boolean(v)))].filter(v=>!p.name.toLowerCase().includes(v.toLowerCase())).slice(0,2);
 const detail=note?.description||[p.name,ref&&!p.name.includes(ref)?'Réf. '+ref:null,specs.length?specs.join(' · '):null,'Prix et disponibilité au Maroc sur demande'].filter(Boolean).join('. ');
 const identity=' · Fiche '+code;
 const desc=trimText(detail,160-identity.length)+identity;
 return pageMeta(canonicalProductPath('/produits/'+p.slug+'/'),title,desc,productEligible(p));
}
export const staticPages=[['/','Électroménager pas cher au Maroc','Électroménager à prix compétitifs au Maroc : TV, lave-linge, réfrigérateurs et petit électroménager. Vente en gros et au détail. Demandez nos tarifs.'],['/produits/','Catalogue électroménager Maroc – Prix compétitifs','Découvrez notre catalogue électroménager au Maroc : prix compétitifs, choix multimarque et vente en gros ou au détail. Demandez le prix de votre sélection.'],
['/gros-electromenager/','Gros électroménager pas cher au Maroc','Découvrez réfrigérateurs, lave-linge, congélateurs, cuisinières, fours, plaques et lave-vaisselle. Comparez les modèles selon votre budget ; prix et disponibilité à confirmer.'],['/conseils/','Conseils électroménager Maroc : prix et choix','Réponses concrètes sur les prix au Maroc, la capacité, la consommation et les comparaisons des appareils. Guides Aura Volt pour particuliers et professionnels.'],['/contact/','Contacter Aura Volt pour votre projet','Préparez votre échange avec Aura Volt : références, quantités, ville et besoin professionnel ou particulier. Consultez les informations de contact disponibles.'],['/demande-de-devis/','Devis électroménager Maroc','Composez une demande de devis Aura Volt avec vos références, quantités et destination. Parcours pour revendeurs, hôtels, immobilier et particuliers.'],['/notre-entreprise/','Aura Volt – Électroménager au Maroc depuis 1970','Découvrez notre activité électroménager depuis 1970 : vente en gros et au détail, prix compétitifs, livraison et offres pour particuliers et professionnels.'],['/livraison-installation/','Livraison électroménager Maroc : 24h / 48h','Livraison électroménager : 24 h pour les particuliers, 48 h pour les commandes de gros sous conditions. Zones desservies et installation sur devis immobilier.'],['/livraison-sav/','Livraison, garantie et SAV','Retrouvez les démarches Aura Volt pour préparer une livraison, vérifier une garantie et organiser une demande de service après-vente.'],['/garantie-sav/','Garantie et service après-vente électroménager','Vérifiez les conditions de garantie de votre référence et les documents nécessaires au SAV. La couverture dépend du produit et de son usage.'],['/professionnels/','Fournisseur électroménager Maroc','Tarifs professionnels compétitifs pour revendeurs, promoteurs, hôtels et riads au Maroc. Recevez un devis adapté à vos références et quantités.'],['/livraison-zones/','Zones de livraison électroménager Maroc','Livraison à Sidi Bennour, El Jadida, Zemamra, Benguerir, Azemmour, Safi, Marrakech et Youssoufia : préparez votre destination et vos conditions d’accès.']] as const;
export function staticMeta(path:string){const row=staticPages.find(p=>p[0]===path);if(!row)throw new Error('SEO route missing '+path);return pageMeta(row[0],row[1],row[2])}
