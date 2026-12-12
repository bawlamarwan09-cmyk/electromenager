import {pageMeta,absolute} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import {families} from '@/lib/families';
import {products} from '@/lib/catalogue';
import Link from 'next/link';
import {articles} from '@/lib/advice';
import {notFound} from 'next/navigation';
import editorial from '@/database/imports/advice-guides-2026-12-02.json';
import '@/components/advice-guides.css';
export function generateStaticParams(){return articles.map(a=>({slug:a.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const a=articles.find(a=>a.slug===slug);return a?pageMeta('/conseils/'+slug+'/',slug==='dimensions-four-encastrable'?'Four encastrable : taille standard et dimensions':a.title,a.intro.length>155?a.intro.slice(0,152)+'…':a.intro):{}}
const segments:Record<string,string>={'Revendeurs':'revendeurs','Immobilier':'promoteurs-immobiliers','Hôtellerie':'hotels-riads'};
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const a=articles.find(a=>a.slug===slug);if(!a)notFound();
 const note=editorial.find(g=>g.slug===slug);
 const selected=families.filter(f=>f.guide===slug||note?.families.includes(f.slug)).filter(f=>products.some(p=>p.family===f.slug));
 const related=articles.filter(g=>g.slug!==slug).sort((x,y)=>Number(y.category===a.category)-Number(x.category===a.category)).slice(0,3);
 const segment=segments[a.category];
 return <article className="container av-guide-article">
  <JsonLd data={{'@context':'https://schema.org','@type':'Article',headline:a.title,description:a.intro,url:absolute('/conseils/'+slug+'/'),mainEntityOfPage:absolute('/conseils/'+slug+'/'),publisher:{'@type':'Organization',name:'Aura Volt'}}}/>
  <div className="av-guide-breadcrumb"><Link href="/conseils/">Conseils</Link> / {a.category}</div>
  <header><span className="av-guide-topic">GUIDE · {a.category}</span><h1>{a.title}</h1><div className="av-direct-answer"><strong>La réponse en bref</strong><p>{a.intro}</p></div></header>
  <div className="av-guide-layout"><div>
    <nav className="av-guide-toc" aria-label="Questions du guide"><strong>Dans ce guide</strong>{a.sections.map(([q],i)=><a key={i} href={'#question-'+(i+1)}>{q}</a>)}</nav>
    {a.sections.map(([q,answer],i)=><section className="av-question" id={'question-'+(i+1)} key={i}><h2>{q}</h2><p>{answer}</p></section>)}
    {note?.sources.length?<section className="av-guide-sources"><h2>Sources et repères</h2><p>Les exemples de prix externes sont des relevés datés, pas des offres Aura Volt. Les prix peuvent changer ; vérifiez la fiche du vendeur. Les exemples de calcul sont des simulations.</p>{note.sources.map(([label,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}</section>:null}
    <p className="av-guide-fine">Vérifiez toujours la fiche technique, les conditions de garantie et la notice du fabricant pour le modèle exact.</p>
    <section className="av-guide-related"><h2>À lire aussi</h2>{related.map(r=><Link key={r.slug} href={'/conseils/'+r.slug+'/'}>{r.title}</Link>)}</section>
  </div><aside className="av-guide-sidebar"><div><span className="av-guide-topic">PRÉPARER VOTRE ACHAT</span><h2>Découvrez les produits du catalogue.</h2>{selected.map(f=><Link key={f.slug} href={'/'+f.slug+'/'}>{f.name}</Link>)}{segment?<Link className="av-guide-cta" href={'/professionnels/'+segment+'/'}>Voir notre offre professionnelle</Link>:<Link className="av-guide-cta" href="/produits/">Explorer le catalogue</Link>}<Link href="/demande-de-devis/">Demander un prix</Link></div></aside></div>
 </article>
}
