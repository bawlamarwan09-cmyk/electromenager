'use client';
import Link from 'next/link';
import {ArrowRight,Tag} from 'lucide-react';
import {useCatalogue} from './CatalogueProvider';
import {isCurrentPromotion} from '@/lib/promotions';
export default function HeroPromoBanner({desktop=false}:{desktop?:boolean}){
 const {products}=useCatalogue();const offers=products.filter(isCurrentPromotion);
 if(!offers.length)return null;
 const max=Math.max(...offers.map(p=>p.discount));
 return <aside className={'hero-promo-banner'+(desktop?' hero-promo-desktop':'')} aria-label="Promotions en cours"><Link href="/produits/?promo=1"><span className="hero-promo-icon"><Tag size={20}/></span><span className="hero-promo-copy"><strong>Offres du moment · jusqu’à −{max} %</strong><small>Sur une sélection de produits</small></span><span className="hero-promo-arrow"><ArrowRight size={20}/><span className="sr-only">Voir les promotions</span></span></Link></aside>;
}
