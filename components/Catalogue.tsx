'use client';
import {useCatalogue} from './CatalogueProvider';
import {useState,useEffect} from 'react';
import {Search,SlidersHorizontal,X} from 'lucide-react';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import ProductCard from './ProductCard';
import {searchProducts} from '@/lib/product-search';
import './catalogue.css';
import {isCurrentPromotion} from '@/lib/promotions';

type Filters={q:string;category:string;brand:string;available:boolean;promotions:boolean;sort:string};
const empty:Filters={q:'',category:'',brand:'',available:false,promotions:false,sort:'selection'};
function readFilters(params:{get:(name:string)=>string|null},categoryNames:string):Filters{const category=params.get('categorie')||'';return {q:params.get('q')||'',category:categoryNames.split('|').includes(category)?category:'',brand:params.get('marque')||'',available:params.get('disponible')==='1',promotions:params.get('promo')==='1',sort:['asc','desc'].includes(params.get('tri')||'')?params.get('tri')!:'selection'}}
export default function Catalogue(){
 const {products,brands,families}=useCatalogue();const params=useSearchParams();const categoryNames=families.map(f=>f.name).join('|');
 const [filters,setFilters]=useState<Filters>(()=>readFilters(params,categoryNames));const [filtersOpen,setFiltersOpen]=useState(false);
 useEffect(()=>{setFilters(readFilters(params,categoryNames))},[params,categoryNames]);
 function apply(patch:Partial<Filters>){const next={...filters,...patch};setFilters(next);const url=new URL(window.location.href);for(const [key,value] of Object.entries({q:next.q,categorie:next.category,marque:next.brand,disponible:next.available?'1':'',promo:next.promotions?'1':'',tri:next.sort==='selection'?'':next.sort})){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key)}window.history.replaceState(null,'',url.pathname+url.search)}
 const filtered=searchProducts(products,filters.q,brands).filter(p=>(!filters.category||p.category===filters.category)&&(!filters.brand||p.brand===filters.brand)&&(!filters.available||p.availability==='in_stock')&&(!filters.promotions||isCurrentPromotion(p)));
 if(filters.sort==='asc')filtered.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(filters.sort==='desc')filtered.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 const active=Number(Boolean(filters.q.trim()))+Number(Boolean(filters.category))+Number(Boolean(filters.brand))+Number(filters.available)+Number(filters.promotions);
 const brandKeys=Array.from(new Set(products.map(p=>p.brand))).sort((a,b)=>(brands[a]||a).localeCompare(brands[b]||b,'fr'));
 return <div className="catalogue-layout">
  <button className="catalogue-mobile-filters" aria-expanded={filtersOpen} aria-controls="catalogue-filters" onClick={()=>setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={18}/>Filtres{active>0&&<span>{active}</span>}</button>
  <aside id="catalogue-filters" className={'catalogue-sidebar'+(filtersOpen?' is-open':'')} aria-label="Filtres du catalogue">
   <div className="catalogue-filter-title"><h2>Filtrer les produits</h2>{active>0&&<button onClick={()=>apply(empty)}>Tout effacer</button>}</div>
   <label className="catalogue-search-label" htmlFor="catalogue-query">Rechercher</label><div className="search-input"><Search size={18}/><input id="catalogue-query" type="search" aria-label="Rechercher dans le catalogue" value={filters.q} onChange={event=>apply({q:event.target.value})} placeholder="Nom, référence…"/>{filters.q&&<button aria-label="Effacer la recherche" onClick={()=>apply({q:''})}><X size={16}/></button>}</div>
   <fieldset className="catalogue-filter-group"><legend>Catégories</legend><div className="catalogue-category-options"><label><input type="radio" name="category" checked={!filters.category} onChange={()=>apply({category:''})}/><span>Tous les produits</span><small>{products.length}</small></label>{families.map(f=><label key={f.slug}><input type="radio" name="category" checked={filters.category===f.name} onChange={()=>apply({category:f.name})}/><span>{f.name}</span><small>{products.filter(p=>p.category===f.name).length}</small></label>)}</div></fieldset>
   <fieldset className="catalogue-filter-group"><legend>Marque</legend><select aria-label="Filtrer par marque" value={filters.brand} onChange={event=>apply({brand:event.target.value})}><option value="">Toutes les marques</option>{brandKeys.map(key=><option key={key} value={key}>{brands[key]||key}</option>)}</select></fieldset>
   <fieldset className="catalogue-filter-group"><legend>Disponibilité</legend><label className="catalogue-stock-option"><input type="checkbox" checked={filters.available} onChange={event=>apply({available:event.target.checked})}/>En stock uniquement</label></fieldset>
   <fieldset className="catalogue-filter-group"><legend>Offres</legend><label className="catalogue-stock-option"><input type="checkbox" checked={filters.promotions} onChange={event=>apply({promotions:event.target.checked})}/>Promotions uniquement</label></fieldset>
   <nav className="catalogue-universes" aria-label="Univers du catalogue"><h3>Explorer nos univers</h3><Link href="/gros-electromenager/">Gros électroménager</Link><Link href="/produits/univers/petit/">Petit électroménager</Link></nav>
  </aside>
  <section className="catalogue-results" aria-label="Produits du catalogue">
   {filters.promotions&&<div className="catalogue-promo-heading"><span>OFFRES DU MOMENT</span><h2>Les promotions en cours</h2><p>Les prix réduits affichés concernent uniquement les produits de cette sélection.</p></div>}
   <div className="catalogue-result-toolbar"><p className="result-count" role="status"><strong>{filtered.length}</strong> produit{filtered.length===1?'':'s'}{filters.category&&<span> · {filters.category}</span>}</p><label className="sort-label">Trier par<select value={filters.sort} onChange={event=>apply({sort:event.target.value})}><option value="selection">Notre sélection</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option></select></label></div>
   {active>0&&<div className="catalogue-active-filters" aria-label="Filtres actifs">{filters.q&&<button onClick={()=>apply({q:''})}>« {filters.q} »<X size={14}/><span className="sr-only">Effacer la recherche</span></button>}{filters.category&&<button onClick={()=>apply({category:''})}>{filters.category}<X size={14}/><span className="sr-only">Retirer la catégorie</span></button>}{filters.brand&&<button onClick={()=>apply({brand:''})}>{brands[filters.brand]||filters.brand}<X size={14}/><span className="sr-only">Retirer la marque</span></button>}{filters.promotions&&<button onClick={()=>apply({promotions:false})}>Promotions<X size={14}/><span className="sr-only">Retirer le filtre promotions</span></button>}{filters.available&&<button onClick={()=>apply({available:false})}>En stock<X size={14}/><span className="sr-only">Retirer la disponibilité</span></button>}</div>}
   {filtered.length?<div className="products-grid">{filtered.map(p=><ProductCard key={p.slug} product={p}/>)}</div>:<div className="empty"><Search size={32}/><h2>Aucun produit trouvé</h2><p>Essayez une autre recherche ou retirez un filtre.</p><button className="button" onClick={()=>apply(empty)}>Réinitialiser les filtres</button></div>}
  </section>
 </div>;
}
