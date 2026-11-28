'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {Search,X} from 'lucide-react';
import {useCatalogue} from './CatalogueProvider';
import {money} from '@/lib/catalogue-utils';
import {searchProducts} from '@/lib/product-search';

function SearchDialog({close}:{close:()=>void}) {
 const {products,brands}=useCatalogue();const [query,setQuery]=useState('');const dialog=useRef<HTMLDialogElement>(null);const router=useRouter();
 const found=query.trim()?searchProducts(products,query,brands):[];
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;const before=document.body.style.overflow;dialog.current?.showModal();document.body.style.overflow='hidden';return()=>{document.body.style.overflow=before;previous?.focus()}},[]);
 return createPortal(<dialog ref={dialog} className="site-search-dialog" aria-labelledby="search-title" onCancel={close} onClick={event=>{if(event.target===event.currentTarget)close()}}>
  <div className="site-search-content"><div className="site-search-heading"><h2 id="search-title">Rechercher un équipement</h2><button className="icon" onClick={close} aria-label="Fermer la recherche"><X/></button></div>
   <form onSubmit={event=>{event.preventDefault();if(query.trim()){router.push('/produits/?q='+encodeURIComponent(query.trim()));close()}}}>
    <label htmlFor="product-search">Nom, référence, marque ou catégorie</label><div className="search-input"><Search size={20}/><input autoFocus id="product-search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Ex. Fresh, WM-9000TL, réfrigérateur…" type="search" maxLength={150}/><button type="submit" className="icon" aria-label="Afficher les résultats"><Search size={20}/></button></div>
   </form>
   <p className="site-search-count" role="status">{query.trim()?`${found.length} résultat${found.length===1?'':'s'}`:'Explorez notre catalogue ou saisissez votre recherche.'}</p>
   {query.trim()?<><div className="site-search-results">{found.slice(0,8).map(product=><Link key={product.slug} href={`/produits/${product.slug}/`} onClick={close}>{product.image&&<img src={product.image} alt=""/>}<span><strong>{product.name}</strong><small>{brands[product.brand]||product.brand} · {product.category}</small></span><span className="site-search-price">{money(product.price)}</span></Link>)}</div>{found.length>0?<Link className="button" href={'/produits/?q='+encodeURIComponent(query.trim())} onClick={close}>Voir tous les résultats</Link>:<p>Aucun produit trouvé. Essayez une marque, une référence ou un autre équipement.</p>}</>:<Link className="under-link" href="/produits/" onClick={close}>Voir tous les produits</Link>}
  </div>
 </dialog>,document.body);
}
export default function SiteSearch({hero=false}:{hero?:boolean}) {
 const [open,setOpen]=useState(false);
 return <><button className={hero?'icon hero-search':'icon'} aria-label="Rechercher un produit" aria-haspopup="dialog" onClick={()=>setOpen(true)}><Search size={20}/></button>{open&&<SearchDialog close={()=>setOpen(false)}/>}</>;
}
