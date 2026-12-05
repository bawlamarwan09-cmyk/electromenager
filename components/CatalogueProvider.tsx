"use client";
import staticCatalogue from '@/lib/storefront.generated.json';
import {createContext,useContext,useEffect,useState,useRef} from 'react';
import {useRouter} from 'next/navigation';
import type {Storefront} from '@/lib/storefront-server';
import {publicCatalogue, type Product} from '@/lib/catalogue-utils';
const publicInitial=publicCatalogue(staticCatalogue);
const Context=createContext<Storefront|null>(null);

// Object property ordering and SQL row ordering alone are not catalogue changes.
// Keep image gallery arrays in their original order, since that order is meaningful.
function canonical(value:unknown):unknown {
 if(Array.isArray(value))return value.map(canonical);
 if(value!==null&&typeof value==='object')return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)]));
 return value;
}
function bySlug<T extends {slug:string}>(rows:T[]):T[]{return [...rows].sort((a,b)=>a.slug.localeCompare(b.slug))}
function fingerprint(data:Storefront){
 return JSON.stringify(canonical({...data,products:bySlug(data.products),families:bySlug(data.families),articles:bySlug(data.articles)}));
}
function retainOrder<T extends {slug:string}>(current:T[],next:T[]):T[]{
 const lookup=new Map(next.map(p=>[p.slug,p]));
 const ordered:T[]=[];
 for(const p of current){const updated=lookup.get(p.slug);if(updated){ordered.push(updated);lookup.delete(p.slug)}}
 return [...ordered,...lookup.values()];
}
export function CatalogueProvider({initial=publicInitial,live,children}:{initial?:Storefront;live:boolean;children:React.ReactNode}){
 const [data,setData]=useState(initial);const router=useRouter();
 const revision=useRef(fingerprint(initial));const initialRevision=useRef(revision.current);
 useEffect(()=>{
  const version=fingerprint(initial);
  if(version===initialRevision.current)return;
  initialRevision.current=version;
  if(version===revision.current)return;
  revision.current=version;
  setData(current=>({...initial,products:retainOrder(current.products,initial.products),families:retainOrder(current.families,initial.families),articles:retainOrder(current.articles,initial.articles)}));
 },[initial]);
 useEffect(()=>{
  if(!live)return;
  let active=true, pending=false;
  const controller=new AbortController();
  const update=async()=>{
   if(pending||document.visibilityState==='hidden')return;
   pending=true;
   try{
    const r=await fetch('/catalogue-live.json',{cache:'no-store',signal:controller.signal});
    if(!r.ok)return;
    const incoming:Storefront=await r.json();
    if(!active||!Array.isArray(incoming.products)||!Array.isArray(incoming.families)||!Array.isArray(incoming.articles))return;
    const next=publicCatalogue(incoming);
    const version=fingerprint(next);
    if(version===revision.current)return;
    revision.current=version;
    setData(current=>({...next,products:retainOrder(current.products,next.products),families:retainOrder(current.families,next.families),articles:retainOrder(current.articles,next.articles)}));
    router.refresh();
   }catch{}finally{pending=false}
  };
  const timer=setInterval(update,3000);
  window.addEventListener('focus',update);
  window.addEventListener('aura:catalogue-updated',update);
  window.addEventListener('storage',update);
  document.addEventListener('visibilitychange',update);
  return()=>{active=false;controller.abort();clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener('aura:catalogue-updated',update);window.removeEventListener('storage',update);document.removeEventListener('visibilitychange',update)};
 },[live,router]);
 return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useCatalogue(){const data=useContext(Context);if(!data)throw new Error('CatalogueProvider absent');return {...data,products:data.products as unknown as Product[],categories:data.families.map(f=>f.name)};}
