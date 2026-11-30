import {staticMeta} from '@/lib/seo';
import Link from 'next/link';
import { Store, Building2, BedDouble, PackageCheck, Check, ChevronRight } from 'lucide-react';
import Appliance from '@/components/Appliance';
import KitchenHero from '@/components/KitchenHero';
import HomeCatalogue from '@/components/HomeCatalogue';
export const metadata=staticMeta('/');
const brandMarks=[["venezia","Venezia","https://www.venezia.ma/images/venezia-logo.png"],["techvision","Techvision","https://images.digitronics.ma/brands/techvision.webp"],["elexia","Elexia","https://images.digitronics.ma/brands/elexia.webp"],["kenz","Kenz","https://images.digitronics.ma/brands/kenz-mark.webp"],["goldenstar","Golden Star","https://images.digitronics.ma/brands/golden-star.webp"],["ariston","Ariston","https://images.digitronics.ma/brands/ariston.webp"],["hisense","Hisense","https://images.digitronics.ma/brands/hisense.webp"],["lg","LG","https://images.digitronics.ma/brands/lg.webp"],["siera","Siera","https://images.digitronics.ma/brands/siera.webp"],["roch","Roch","https://images.digitronics.ma/brands/roch.webp"],["regal","Regal","https://images.digitronics.ma/brands/regal.webp"],["bonomi","Bonomi","https://bonomi.ma/wp-content/uploads/2020/11/logo.png"],["junkers-bosch","Junkers Bosch","https://cdn.simpleicons.org/bosch/EA0016"]];
export default function Home(){return <>
<KitchenHero>
  <div className="hero-editorial-copy">
    <h1 id="home-title"><span>L’électroménager</span> <span>pour vos maisons</span> <span>et vos projets.</span></h1>
    <p>Un savoir-faire familial<br/>depuis 1970.</p>
    <Link href="/produits/">Explorer le catalogue</Link>
  </div>
</KitchenHero>
<div id="home-content" className="home-content">
<div className="intro-line container"><p>Un projet, un besoin, <strong>le bon équipement.</strong></p><span>Vente en gros & au détail</span></div>
<section className="brand-showcase" aria-label="Marques disponibles chez Aura Volt">
<div className="container brand-showcase-head"><span className="eyebrow">LES MARQUES DU CATALOGUE</span><p>Des références pour la maison et les professionnels.</p></div>
<div className="brand-marquee"><div className="brand-track">
<div className="brand-set">{brandMarks.map(([slug,name,src])=><Link className="brand-logo-link" href={'/marques/'+slug+'/'} key={slug} aria-label={'Découvrir la marque '+name}><img className="brand-logo" src={src} alt={name} /></Link>)}</div>
<div className="brand-set" aria-hidden="true">{brandMarks.map(([slug,name,src])=><span className="brand-logo-link" key={slug}><img className="brand-logo" src={src} alt="" /></span>)}</div>
</div></div></section>
<HomeCatalogue/>
<section className="professional-section"><div className="container pro-inner"><div className="pro-intro"><span className="eyebrow">AURA VOLT · DEPUIS 1970</span><h2>Votre activité avance.<br/>Votre équipement suit.</h2><p>Un approvisionnement pour votre magasin, un projet immobilier à équiper ou un hôtel à préparer : nous construisons avec vous une sélection adaptée aux volumes, aux usages et aux délais de votre projet.</p><Link className="button light" href="/professionnels/">Parler de mon projet professionnel</Link><small>Vente en gros · Livraison annoncée sous 48 h</small></div><div className="pro-list">{[[Store,'Revendeurs & magasins','Une offre multi-catégories pour réapprovisionner votre point de vente.','revendeurs'],[Building2,'Promoteurs immobiliers','Des équipements coordonnés et une installation étudiée selon votre chantier.','promoteurs-immobiliers'],[BedDouble,'Hôtels & riads','Des solutions pensées pour les chambres, cuisines et espaces communs.','hotels-riads']].map(([Icon,title,text,slug],i)=>{const I=Icon as typeof Store;return <Link href={'/professionnels/'+slug+'/'} key={i}><I size={30} strokeWidth={1.25}/><div><h3>{String(title)}</h3><p>{String(text)}</p></div><ChevronRight size={20}/></Link>})}</div></div></section>
<section className="story-section container"><div className="story-image"><img src="/images/showroom.png" alt="Showroom d’électroménager — illustration" loading="lazy"/><span>Le choix commence par l’écoute.</span></div><div className="story-copy"><span className="eyebrow">PLUS QU’UN ÉQUIPEMENT</span><h2>Un interlocuteur.<br/>À chaque étape.</h2><p>Choisir le bon appareil, organiser votre commande, comprendre les conditions de livraison : nous sommes là pour vous accompagner.</p><ul>{['Un conseil adapté à votre besoin','Une offre claire, selon votre projet','Un accompagnement après l’achat'].map(t=><li key={t}><Check size={18}/>{t}</li>)}</ul><Link href="/notre-entreprise/" className="under-link">Faire connaissance avec Aura Volt</Link></div></section>
<section className="section container advice-home"><div className="section-heading"><div><span className="eyebrow">FAIRE LE BON CHOIX</span><h2>Un peu de conseil. Beaucoup de confort.</h2></div><Link className="under-link" href="/conseils/">Tous nos conseils</Link></div><div className="advice-grid"><Link href="/conseils/choisir-capacite-lave-linge/" className="advice-card"><div className="advice-art"><Appliance type="washer"/></div><div><span className="category-label">GUIDE · LAVAGE</span><h3>Quelle capacité choisir pour votre lave-linge ?</h3><span className="under-link">Lire le conseil</span></div></Link><Link href="/conseils/choisir-refrigerateur/" className="advice-card"><div className="advice-art"><Appliance type="fridge"/></div><div><span className="category-label">GUIDE · FROID</span><h3>Le réfrigérateur adapté à votre quotidien.</h3><span className="under-link">Lire le conseil</span></div></Link></div></section>
<section className="contact-banner"><div className="container"><div><span className="eyebrow">ON EN PARLE ?</span><h2>Votre prochain projet commence ici.</h2></div><Link className="button" href="/contact/">Parlons de votre besoin</Link></div></section>
</div></>}
