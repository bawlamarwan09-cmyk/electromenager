'use client';
import {ArrowRight} from 'lucide-react';
export default function DeveloperPackButton({pack}:{pack:string}){
 return <button type="button" className="rv-product-quote" onClick={()=>{window.dispatchEvent(new CustomEvent('aura-project-pack',{detail:pack}));document.getElementById('devis-projet')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('project-contact')?.focus({preventScroll:true})}}>Chiffrer ce pack <ArrowRight size={16}/></button>
}
