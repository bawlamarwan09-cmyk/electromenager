'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Pause,Play} from 'lucide-react';

// Actual logo artwork only; never display a photograph of a cardboard box as a logo.
const logos:Record<string,string>={
  "venezia": "https://www.venezia.ma/images/venezia-logo.png",
  "techvision": "https://images.digitronics.ma/brands/techvision.webp",
  "elexia": "https://images.digitronics.ma/brands/elexia.webp",
  "kenz": "https://images.digitronics.ma/brands/kenz-mark.webp",
  "goldenstar": "https://images.digitronics.ma/brands/golden-star.webp",
  "ariston": "https://images.digitronics.ma/brands/ariston.webp",
  "hisense": "https://images.digitronics.ma/brands/hisense.webp",
  "lg": "https://images.digitronics.ma/brands/lg.webp",
  "siera": "https://images.digitronics.ma/brands/siera.webp",
  "roch": "https://images.digitronics.ma/brands/roch.webp",
  "regal": "https://images.digitronics.ma/brands/regal.webp",
  "bonomi": "https://bonomi.ma/wp-content/uploads/2020/11/logo.png",
  "junkers-bosch": "https://cdn.simpleicons.org/bosch/EA0016",
  "fresh": "https://upload.wikimedia.org/wikipedia/commons/3/3a/Fresh_Electric.svg",
  "itimat": "https://files.glotr.uz/brands/logo/2021/2021-12-22-11-53-15-638191-4c64312017f096fa9c881c9e5b1eb5e2.png?_=gzb9y"
};
type Brand={slug:string;name:string};
export default function ResellerBrandMarquee({brands}:{brands:Brand[]}){
 const [paused,setPaused]=useState(false);
 const [failed,setFailed]=useState<string[]>([]);
 const mark=(brand:Brand,copy=false)=>logos[brand.slug]&&!failed.includes(brand.slug)
  ?<img src={logos[brand.slug]} alt={copy?'':brand.name} decoding="async" onError={()=>setFailed(old=>old.includes(brand.slug)?old:[...old,brand.slug])}/>
  :<span className="rv-brand-name">{brand.name}</span>;
 if(!brands.length)return null;
 return <section className="rv-brand-showcase" aria-label="Nos marques disponibles">
  <div className="rv-wrap rv-brand-head"><div><h2>Nos marques disponibles</h2><p>Découvrez les marques du catalogue Aura Volt.</p></div>
   <button className="rv-brand-toggle" type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} aria-label={paused?'Reprendre le défilement des marques':'Mettre en pause le défilement des marques'}>{paused?<Play size={16}/>:<Pause size={16}/>}<span>{paused?'Reprendre':'Pause'}</span></button>
  </div>
  <div className={'rv-brand-window'+(paused?' is-paused':'')}><div className="rv-brand-track" style={{animationDuration:Math.max(22,brands.length*1.8)+'s'}}>
   <div className="rv-brand-set">{brands.map(brand=><Link className="rv-brand-link" key={brand.slug} href={'/marques/'+brand.slug+'/'} aria-label={'Découvrir '+brand.name} title={brand.name}>{mark(brand)}</Link>)}</div>
   <div className="rv-brand-set rv-brand-copy" aria-hidden="true">{brands.map(brand=><Link className="rv-brand-link" key={brand.slug} href={'/marques/'+brand.slug+'/'} tabIndex={-1} title={brand.name}>{mark(brand,true)}</Link>)}</div>
  </div></div>
 </section>
}
