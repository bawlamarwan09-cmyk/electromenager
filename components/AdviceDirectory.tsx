'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Search,ArrowRight,BookOpen} from 'lucide-react';
type Guide={slug:string;title:string;category:string;intro:string;image:string;sections:string[][]};
const photos:Record<string,string>={washer:'washer',fridge:'fridge',vacuum:'vacuum',oven:'oven',tv:'tv',espresso:'espresso','chauffe-eau':'chauffe-eau','lave-vaisselle':'scene',climatiseurs:'bedroom'};
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export default function AdviceDirectory({guides}:{guides:Guide[]}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('');
 const categories=[...new Set(guides.map(a=>a.category))].sort((a,b)=>a.localeCompare(b,'fr'));
 const words=norm(query).split(/\s+/).filter(Boolean);
 const matching=guides.filter(a=>(!category||a.category===category)&&words.every(w=>norm([a.title,a.category,a.intro,...a.sections.flat()].join(' ')).includes(w)));
 return <div className="av-advice-directory">
  <div className="av-advice-search"><Search size={20}/><input aria-label="Rechercher une question" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ex. prix lave-linge, 50 L, No Frost…"/>{query&&<button type="button" onClick={()=>setQuery('')}>Effacer</button>}</div>
  <nav className="av-advice-filters" aria-label="Filtrer les guides">{['',...categories].map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)}>{c||'Tous les sujets'}</button>)}</nav>
  <p className="av-advice-count" aria-live="polite">{matching.length} guide{matching.length!==1?'s':''} · {matching.reduce((n,a)=>n+a.sections.length,0)} questions</p>
  {matching.length?<div className="av-advice-grid">{matching.map(a=>{const hits=words.length?a.sections.map(([q,answer],i)=>({q,i,match:words.every(w=>norm(q+' '+answer).includes(w))})).filter(x=>x.match):[];return <article className="av-guide-card" key={a.slug}>
    <Link href={'/conseils/'+a.slug+'/'} className="av-guide-image"><img src={'/images/kitchen/'+(photos[a.image]||'scene')+'.webp'} alt="" loading="lazy"/></Link>
    <div className="av-guide-copy"><span className="av-guide-topic">{a.category}</span><h2><Link href={'/conseils/'+a.slug+'/'}>{a.title}</Link></h2><p>{a.intro}</p>{hits.length>0&&<div className="av-guide-matches">{hits.slice(0,2).map(({q,i})=><Link key={i} href={'/conseils/'+a.slug+'/#question-'+(i+1)}>{q}</Link>)}</div>}<Link className="av-guide-link" href={'/conseils/'+a.slug+'/'}><BookOpen size={15}/> {a.sections.length} réponses <ArrowRight size={16}/></Link></div>
  </article>})}</div>:<p>Aucun guide correspondant. Essayez un nom d’appareil ou effacez les filtres.</p>}
 </div>
}
