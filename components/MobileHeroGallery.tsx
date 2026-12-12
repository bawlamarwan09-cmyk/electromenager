'use client';
import Link from 'next/link';
import {ArrowRight,Coffee,CookingPot,WashingMachine,ArrowUpRight} from 'lucide-react';
import {useCatalogue} from './CatalogueProvider';
import ProductPhoto from './ProductPhoto';
import HeroPromoBanner from './HeroPromoBanner';
const categories=[{family:'fours-posables',label:'Cuisine',Icon:CookingPot},{family:'machines-a-laver',label:'Lavage',Icon:WashingMachine},{family:'produits/univers/petit',label:'Petit électroménager',Icon:Coffee}];
export default function MobileHeroGallery({onChoose}:{onChoose:(family:string,trigger:HTMLButtonElement,slug?:string)=>void}){
 const {products}=useCatalogue();
 const find=(family:string)=>products.find(p=>p.family===family&&p.image&&!p.image.includes('/catalogue-real/'));
 const fridge=products.find(p=>p.family==='refrigerateurs'&&/\bM250\b/i.test(p.name)&&p.image)||find('refrigerateurs');
 const washer=find('machines-a-laver'),coffee=find('machines-a-cafe');
 return <div className="mobile-product-hero bright-mobile-hero"><div className="bright-hero-intro"><span className="bright-hero-kicker">Gros & détail · Maroc</span><h2>L’électroménager,<br/>au juste prix.</h2><p>Pour votre maison. Pour vos projets.</p></div>
 <HeroPromoBanner/>
 <div className="bright-hero-stage" aria-label="Découvrez nos appareils"><div className="bright-hero-arch" aria-hidden="true"/><div className="bright-hero-plinth" aria-hidden="true"/>{[{p:washer,slot:'washer'},{p:fridge,slot:'fridge'},{p:coffee,slot:'coffee'}].map(({p,slot})=>p&&<button type="button" key={slot} className={'bright-stage-product bright-stage-'+slot} aria-label={'Découvrir '+p.name} onClick={event=>onChoose(p.family,event.currentTarget,p.slug)}><ProductPhoto productSlug={p.slug} image={p.image} alt={p.name} sizes="(max-width:800px) 42vw, 1px"/><span className="bright-stage-discover" aria-hidden="true"><ArrowUpRight size={15}/></span></button>)}</div>
 <div className="bright-hero-actions"><p className="bright-hero-trust"><span/>Depuis 1970<span/></p><Link className="bright-products-cta" href="/produits/">Découvrir les produits <ArrowRight size={20}/></Link><Link className="bright-quote-cta" href="/demande-de-devis/">Demander un devis <ArrowRight size={19}/></Link><nav className="bright-hero-categories" aria-label="Explorer les catégories">{categories.map(({family,label,Icon})=><Link key={family} href={'/'+family+'/'}><Icon size={22}/><span>{label}</span></Link>)}</nav></div></div>;
}
