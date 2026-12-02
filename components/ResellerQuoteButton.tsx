'use client';
import {ArrowRight} from 'lucide-react';
export default function ResellerQuoteButton({product}:{product:string}){
 return <button type="button" className="rv-product-quote" onClick={()=>{window.dispatchEvent(new CustomEvent('aura-reseller-reference',{detail:product}));document.getElementById('demande-professionnelle')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('rv-name')?.focus({preventScroll:true})}}>Demander le prix de gros <ArrowRight size={15}/></button>
}
