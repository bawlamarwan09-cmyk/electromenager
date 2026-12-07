'use client';
import {useCatalogue} from './CatalogueProvider';
import {money} from '@/lib/catalogue-utils';
import Link from 'next/link';
import Image from 'next/image';
import {useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties} from 'react';
import {ChevronLeft, ChevronRight, Hand, ChevronDown, Pause, Play, X} from 'lucide-react';
import HeroNavigation from './HeroNavigation';
import ProductPhoto from './ProductPhoto';
import MobileHeroGallery from './MobileHeroGallery';
import './kitchen.css';

const rooms = [
  {name:'Cuisine',photo:'scene',alt:'Cuisine en noyer équipée de gros et petit électroménager'},
  {name:'Chambre',photo:'bedroom',alt:'Chambre avec téléviseur'},
  {name:'Salle de bain',photo:'bathroom',alt:'Salle de bain avec douche et chauffe-eau'},
];
const kitchenPoints = [
  {family:'refrigerateurs', label:'Réfrigérateur', x:41.7,y:50,w:12,h:59},
  {family:'fours', label:'Four', x:53.8,y:43,w:10,h:21},
  {family:'machines-a-cafe', label:'Machine à café', x:64.8,y:44,w:7,h:19},
  {family:'appareils-a-panini', label:'Presse-panini', x:74,y:45,w:8,h:16},
  {family:'machines-a-laver', label:'Lave-linge', x:77.8,y:68,w:11,h:26},
  {family:'aspirateurs', label:'Aspirateur', x:95.5,y:56,w:5,h:44},
];
const transparentTelevisionCutouts = new Set([
  'hisense-32a4k', 'koln-43-android', 'lg-43lm6300', 'lg-55ua73',
  'recson-43-android14', 'starvision-43-android14',
  'techvision-32-qled-4', 'techvision-65-qled',
]);
function heroProductImage(image:string | undefined, family:string) {
  if (family !== 'televiseurs' || !image) return image;
  const file = image.split(/[?#]/, 1)[0].split('/').pop() ?? '';
  const match = file.match(/^(.*)\.(jpe?g)$/i);
  if (!match || !transparentTelevisionCutouts.has(match[1].toLowerCase())) return image;
  return image.replace(/\.(?:jpe?g)(?=([?#]|$))/i, '.webp');
}
const positions = [
  ...kitchenPoints.map(point=>({...point,room:'scene'})),
  {room:'scene',family:'blenders',label:'Blender',x:86.8,y:43,w:5,h:19},
  {room:'bedroom',family:'televiseurs',label:'Téléviseur',x:92,y:39,w:11,h:25},
  {room:'bathroom',family:'chauffe-eau',label:'Chauffe-eau',x:81,y:24,w:12,h:31},
];


export default function KitchenHero({children}:{children:ReactNode}) {
 const {products}=useCatalogue();
 const groups = useMemo(()=>positions.map(point=>{
   const models=products.filter(product=>product.family===point.family);
   if(point.family==='fours'&&!models.length){
     return {...point,modelLabel:'Four posable',models:products.filter(product=>product.family==='fours-posables')};
   }
   return {...point,modelLabel:point.label,models};
 }).filter(group=>group.models.length||group.family==='fours'),[products]);
  const [room,setRoom]=useState(rooms[0]);
  const [family,setFamily]=useState<string | null>(null);
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [visible,setVisible]=useState(true);
  const [mobile,setMobile]=useState(false);
  useEffect(()=>{const query=window.matchMedia('(max-width:800px)');const update=()=>setMobile(query.matches);update();query.addEventListener('change',update);return()=>query.removeEventListener('change',update)},[]);
  const [pageVisible,setPageVisible]=useState(true);
  const hero=useRef<HTMLElement>(null);
  const viewer=useRef<HTMLDialogElement>(null);
  const devicePicker=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    const update=()=>setPageVisible(document.visibilityState!=='hidden');
    update();document.addEventListener('visibilitychange',update);
    return ()=>document.removeEventListener('visibilitychange',update);
  },[]);
  useEffect(()=>{
    const element=hero.current;
    if(!element||!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if (mobile || family || paused || !visible || !pageVisible) return;
    const timer=window.setTimeout(()=>{
      if(document.visibilityState==='hidden')return;
      setRoom(rooms[(rooms.indexOf(room)+1)%rooms.length]);
    },5000);
    return ()=>window.clearTimeout(timer);
  },[room,family,paused,visible,pageVisible,mobile]);
  const active=groups.find(g=>g.family===family)??(family==='fours-posables'?{family:'fours-posables',modelLabel:'Four posable',models:products.filter(p=>p.family==='fours-posables')}:undefined);
  const model=active?.models[index] ?? active?.models[0];
  // Keep just the current image and two neighbours mounted. Their image requests
  // and decoded pixels are reused when stepping, without loading the catalogue.
  const nearbyModels=active?.models.length?[...new Set([-1,0,1].map(offset=>(index+offset+active.models.length)%active.models.length))].map(i=>active.models[i]):[];
  const trigger=useRef<HTMLElement | null>(null);
  const hasModel=Boolean(model);
  useEffect(()=>{
    const dialog=viewer.current;
    if(!family||!hasModel||!dialog)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    if(!dialog.open)dialog.showModal();
    return ()=>{if(dialog.open)dialog.close();document.body.style.overflow=previous};
  },[family,hasModel]);
  function close() {
    setFamily(null);
    requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));
  }
  function step(delta:number) {
    if (active) setIndex(current=>(current+delta+active.models.length)%active.models.length);
  }
  return <section ref={hero} className="kitchen" aria-label="Explorer les pièces">
    <HeroNavigation/>
    <div className="kitchen-main">
    <div className="kitchen-scene" inert={!!active}>
      {rooms.map(r=><div key={r.photo} className="room-slide" data-current={room===r} inert={room!==r} aria-hidden={room!==r}>
      {room===r&&<>
      <picture><source media="(max-width:800px)" srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"/><Image className="kitchen-room" src={`/images/kitchen/${r.photo}.webp`} alt={r.alt} fill sizes="(max-width:800px) 1440px, 100vw" fetchPriority={r===rooms[0]?'high':'auto'} loading="eager"/></picture>
      </>}
      {groups.filter(group=>group.room===r.photo).map(group=>{
        const pinProps={
          className:'kitchen-pin pin-'+group.family,
          style:{left:group.x+'%',top:group.y+'%',width:group.w+'%',height:group.h+'%','--pin-y':group.y/100,'--pin-h':group.h/100} as CSSProperties,
          'aria-label':group.label,
          title:group.label,
        };
        const hand=<span><Hand size={17} aria-hidden="true"/></span>;
        if(!group.models.length)return <Link key={group.family} href={`/${group.family}/`} {...pinProps}>{hand}</Link>;
        return <button key={group.family} type="button" {...pinProps}
          onClick={event=>{trigger.current=event.currentTarget;setFamily(group.family);setIndex(0)}}>{hand}</button>;
      })}
      </div>)}
    </div>
    <MobileHeroGallery onChoose={(next,button,slug)=>{trigger.current=button;setFamily(next);const list=groups.find(group=>group.family===next)?.models??products.filter(p=>p.family===next);setIndex(Math.max(0,list.findIndex(p=>p.slug===slug)))}}/>
    {children}
    <span className="room-hint"><Hand size={16}/> Touchez un appareil pour découvrir nos modèles</span>
    <details ref={devicePicker} className="kitchen-device-picker">
      <summary>Choisir un appareil <ChevronDown size={18}/></summary>
      <div className="kitchen-device-options">{groups.filter(group=>group.models.length).map(group=><button type="button" key={group.family} onClick={event=>{trigger.current=devicePicker.current?.querySelector('summary')??event.currentTarget;setFamily(group.family);setIndex(0);if(devicePicker.current)devicePicker.current.open=false}}>{group.label}</button>)}</div>
    </details>
    {active && model && <dialog ref={viewer} className="kitchen-stage" aria-labelledby="kitchen-product-title" onCancel={event=>{event.preventDefault();close()}} onClick={event=>{if(event.target===event.currentTarget) close()}}>
      <button type="button" autoFocus className="kitchen-close" aria-label="Revenir à la pièce" onClick={close}><X/></button>
      <div className="kitchen-object">{nearbyModels.map(candidate=><div key={candidate.slug} className="kitchen-product-frame" data-current={candidate.slug===model.slug} aria-hidden={candidate.slug!==model.slug}>
        <ProductPhoto image={heroProductImage(candidate.image, active.family)} alt={candidate.slug===model.slug?model.name:''} priority={candidate.slug===model.slug} eager sizes="(max-width:800px) 80vw, 440px"/>
      </div>)}</div>
      <div className="kitchen-card">
        <div aria-live="polite" aria-atomic="true"><small>{active.modelLabel}</small><h2 id="kitchen-product-title">{model.name}</h2><strong>{money(model.price)}</strong></div>
        <div className="kitchen-actions">
          {active.models.length>1 && <><button aria-label="Modèle précédent" onClick={()=>step(-1)}><ChevronLeft/></button>
            <span>{index+1} / {active.models.length}</span><button aria-label="Modèle suivant" onClick={()=>step(1)}><ChevronRight/></button></>}
          <Link href={`/produits/${model.slug}/`}>Voir la fiche</Link>
        </div>
      </div>
    </dialog>}
    </div>
    <a className="hero-scroll" href="#home-content" aria-label="Découvrir les produits"><ChevronDown size={24}/></a>
    <nav className="room-controls" aria-label="Diaporama des pièces">
      {rooms.map(r=><button key={r.photo} className="room-dot" aria-label={r.name} aria-pressed={r===room}
        onClick={()=>setRoom(r)}><span/></button>)}
      <button aria-label={paused?'Lire le diaporama':'Mettre le diaporama en pause'} onClick={()=>setPaused(!paused)}>
        {paused?<Play size={16}/>:<Pause size={16}/>}
      </button>
    </nav>
  </section>;
}
