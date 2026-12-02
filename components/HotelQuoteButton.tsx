'use client';
import {ArrowRight} from 'lucide-react';
export default function HotelQuoteButton({need}:{need:string}){
 return <button type="button" className="rv-product-quote" onClick={()=>{window.dispatchEvent(new CustomEvent('aura-hotel-need',{detail:need}));document.getElementById('devis-hotel')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('hotel-contact')?.focus({preventScroll:true})}}>Demander un devis <ArrowRight size={16}/></button>
}
