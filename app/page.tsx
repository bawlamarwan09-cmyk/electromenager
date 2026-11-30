import {staticMeta} from '@/lib/seo';
import Link from 'next/link';
import { Store, Building2, BedDouble, ChevronRight, ChevronDown } from 'lucide-react';
import Appliance from '@/components/Appliance';
import KitchenHero from '@/components/KitchenHero';
import HomeCatalogue from '@/components/HomeCatalogue';
export const metadata=staticMeta('/');
const homepageFaqs=[
  ['Quelle capacité choisir pour un lave-linge ?','Le bon choix dépend du nombre de personnes à la maison, de la fréquence des lessives et de la place disponible. Comparez la capacité en kilogrammes indiquée sur chaque fiche. Notre guide vous aide à choisir.'],
  ['Comment choisir un réfrigérateur adapté à ma cuisine ?','Comparez le volume, le type de froid et l’agencement, puis mesurez la hauteur, la largeur et la profondeur de l’emplacement. Pensez aussi à l’ouverture des portes et aux dégagements nécessaires.'],
  ['Quels sont les délais de livraison ?','À titre indicatif, le délai annoncé est de 24 h pour les commandes au détail et de 48 h pour les commandes en gros. Le délai exact est confirmé selon la ville, la disponibilité et la quantité commandée.'],
  ['Proposez-vous des équipements pour hôtels et projets immobiliers ?','Oui. Aura Volt prépare des sélections et des devis pour les revendeurs, les promoteurs immobiliers et les hôtels, selon les équipements et les quantités nécessaires. L’installation peut être étudiée pour les projets immobiliers.'],
  ['Quelle garantie est comprise avec un appareil ?','La durée dépend du modèle : elle est précisée sur sa fiche produit ou confirmée au moment du devis. Contactez-nous si vous avez besoin de vérifier la garantie ou les modalités de service après-vente.']
];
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

<HomeCatalogue/>
<section className="professional-section"><div className="container pro-inner"><div className="pro-intro"><span className="eyebrow">AURA VOLT · DEPUIS 1970</span><h2>Votre activité avance.<br/>Votre équipement suit.</h2><p>Un approvisionnement pour votre magasin, un projet immobilier à équiper ou un hôtel à préparer : nous construisons avec vous une sélection adaptée aux volumes, aux usages et aux délais de votre projet.</p><Link className="button light" href="/professionnels/">Parler de mon projet professionnel</Link><small>Vente en gros · Livraison annoncée sous 48 h</small></div><div className="pro-list">{[[Store,'Revendeurs & magasins','Une offre multi-catégories pour réapprovisionner votre point de vente.','revendeurs'],[Building2,'Promoteurs immobiliers','Des équipements coordonnés et une installation étudiée selon votre chantier.','promoteurs-immobiliers'],[BedDouble,'Hôtels & riads','Des solutions pensées pour les chambres, cuisines et espaces communs.','hotels-riads']].map(([Icon,title,text,slug],i)=>{const I=Icon as typeof Store;return <Link href={'/professionnels/'+slug+'/'} key={i}><I size={30} strokeWidth={1.25}/><div><h3>{String(title)}</h3><p>{String(text)}</p></div><ChevronRight size={20}/></Link>})}</div></div></section>
<section className="faq-home container" aria-labelledby="faq-title">
  <div className="faq-home-intro">
    <span className="eyebrow">QUESTIONS FRÉQUENTES</span>
    <h2 id="faq-title">Les réponses avant de choisir.</h2>
    <p>Capacité, dimensions, livraison ou projet professionnel : retrouvez les informations utiles pour avancer.</p>
    <Link href="/conseils/" className="under-link">Voir tous nos conseils</Link>
  </div>
  <div className="faq-home-list">{homepageFaqs.map(([question,answer])=><details className="faq-home-item" key={question}>
    <summary><span>{question}</span><ChevronDown size={19} aria-hidden="true"/></summary>
    <p>{answer}</p>
  </details>)}</div>
</section>
<section className="section container advice-home"><div className="section-heading"><div><span className="eyebrow">FAIRE LE BON CHOIX</span><h2>Un peu de conseil. Beaucoup de confort.</h2></div><Link className="under-link" href="/conseils/">Tous nos conseils</Link></div><div className="advice-grid"><Link href="/conseils/choisir-capacite-lave-linge/" className="advice-card"><div className="advice-art"><Appliance type="washer"/></div><div><span className="category-label">GUIDE · LAVAGE</span><h3>Quelle capacité choisir pour votre lave-linge ?</h3><span className="under-link">Lire le conseil</span></div></Link><Link href="/conseils/choisir-refrigerateur/" className="advice-card"><div className="advice-art"><Appliance type="fridge"/></div><div><span className="category-label">GUIDE · FROID</span><h3>Le réfrigérateur adapté à votre quotidien.</h3><span className="under-link">Lire le conseil</span></div></Link></div></section>
<section className="contact-banner"><div className="container"><div><span className="eyebrow">ON EN PARLE ?</span><h2>Votre prochain projet commence ici.</h2></div><Link className="button" href="/contact/">Parlons de votre besoin</Link></div></section>
</div></>}
