'use client';
import Link from 'next/link';
import Image,{getImageProps} from 'next/image';
import {useState} from 'react';
import {Menu, X, ShoppingBag} from 'lucide-react';
import {useQuote} from './Shell';
import SiteSearch from './SiteSearch';

export default function HeroNavigation() {
  const [open,setOpen]=useState(false);
  const mobileLogo=getImageProps({src:'/images/logo.jpeg',alt:'',width:260,height:176,sizes:'95px'}).props;
  const quote=useQuote();
  return <div className="hero-nav">
    <Link href="/" className="hero-logo" aria-label="Aura Volt accueil"><picture><source media="(max-width:800px)" srcSet={mobileLogo.srcSet||mobileLogo.src} sizes="95px"/><Image src="/images/logo-transparent.webp" alt="" width={260} height={176} sizes="(max-width:800px) 95px, 125px"/></picture></Link>
    <nav id="hero-navigation" aria-label="Navigation principale" className={open?'hero-links is-open':'hero-links'}>
      {[['/produits/','Catalogue'],['/professionnels/','Professionnels'],['/conseils/','Conseils'],['/notre-entreprise/','Notre entreprise']].map(([href,title])=>
        <Link key={href} href={href} onClick={()=>setOpen(false)}>{title}</Link>)}
    </nav>
    <div className="hero-nav-actions"><SiteSearch hero/>
      <button className="hero-orders" aria-label={`Mon panier, ${quote.items.length} produits`} onClick={quote.open}>
        <ShoppingBag size={20}/><span>Mon panier</span>{quote.items.length>0 && <b>{quote.items.length}</b>}
      </button>
      <button className="hero-menu" aria-label={open?'Fermer le menu':'Ouvrir le menu'} aria-expanded={open} aria-controls="hero-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div>
  </div>;
}
