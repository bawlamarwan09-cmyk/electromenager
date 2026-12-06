'use client';
import {useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Coffee,CookingPot,WashingMachine} from 'lucide-react';
import {useCatalogue} from './CatalogueProvider';
import ProductPhoto from './ProductPhoto';
const collections=[{family:'machines-a-cafe',label:'Café',Icon:Coffee},{family:'fours-posables',label:'Cuisine',Icon:CookingPot},{family:'machines-a-laver',label:'Lavage',Icon:WashingMachine}];
export default function MobileHeroGallery({onChoose}:{onChoose:(family:string,trigger:HTMLButtonElement)=>void}){
 const {products}=useCatalogue();const [selected,setSelected]=useState(0);
 const find=(family:string)=>products.find(p=>p.family===family&&p.image&&!p.image.includes('/catalogue-real/'));
 const main=find(collections[selected].family),fridge=find('refrigerateurs'),side=selected===2?find('machines-a-cafe'):find('machines-a-laver');
 return <div className="mobile-product-hero"><div className="mobile-product-intro"><span>GROS & DÉTAIL · MAROC</span><h1>L’électroménager,<br/><em>au juste prix.</em></h1><p>Pour votre maison. Pour vos projets.</p></div>
 <div className="mobile-product-body"><div className="mobile-product-tabs" role="tablist" aria-label="Explorer les collections">{collections.map(({label,Icon},i)=><button key={label} type="button" role="tab" aria-selected={selected===i} onClick={()=>setSelected(i)}><Icon size={17}/>{label}</button>)}</div>
 <div className="mobile-product-collage"><button className="mobile-featured-product" aria-label={main?'Découvrir '+main.name:'Explorer '+collections[selected].label} disabled={!main} onClick={e=>onChoose(collections[selected].family,e.currentTarget)}><span className="mobile-product-label">{collections[selected].label} <ArrowUpRight size={16}/></span>{main&&<ProductPhoto productSlug={main.slug} image={main.image} alt={main.name} sizes="(max-width:800px) 64vw, 1px"/>}</button>
 {[fridge,side].map((p,i)=>p&&<button key={p.slug} className={'mobile-side-product mobile-side-'+i} aria-label={'Découvrir '+p.name} onClick={e=>onChoose(p.family,e.currentTarget)}><ProductPhoto productSlug={p.slug} image={p.image} alt={p.name} sizes="(max-width:800px) 34vw, 1px"/><ArrowUpRight size={15}/></button>)}</div>
 <Link className="mobile-products-cta" href={'/'+collections[selected].family+'/'}>Découvrir les produits <ArrowUpRight size={19}/></Link><Link className="mobile-quote-cta" href="/demande-de-devis/">Demander un devis</Link><p className="mobile-product-trust"><span/>Au service de vos projets depuis 1970<span/></p></div></div>;
}
