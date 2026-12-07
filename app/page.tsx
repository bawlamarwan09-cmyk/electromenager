import HeroPromoBanner from '@/components/HeroPromoBanner';
import {staticMeta} from '@/lib/seo';
import Link from 'next/link';
import { Store, Building2, BedDouble, ChevronRight, ChevronDown } from 'lucide-react';
import Appliance from '@/components/Appliance';
import KitchenHero from '@/components/KitchenHero';
import HomeCatalogue from '@/components/HomeCatalogue';
export const metadata=staticMeta('/');
const homepageFaqs=[
  ['Quel budget prévoir et quel modèle me conseillez-vous ?','Vous cherchez de l’électroménager pas cher au Maroc ? Indiquez-nous votre budget maximum, le nombre de personnes à la maison et votre usage : nous vous orienterons vers les références adaptées. Les tarifs et la disponibilité sont confirmés avant commande ; demandez le prix si celui-ci n’est pas affiché.'],
  ['Quelle capacité choisir pour un lave-linge ?','À titre de repère : 6 à 7 kg pour 1 à 2 personnes, 8 à 9 kg pour 3 à 4 personnes, et autour de 10 kg à partir de 5 personnes. La fréquence des lessives et le linge volumineux peuvent modifier le choix. Vérifiez la capacité exacte sur la fiche : certaines références du catalogue restent à confirmer.'],
  ['Combien d’eau consomme un lave-linge par cycle ?','La consommation varie selon le modèle, le programme et la charge. Quand elle est indiquée, comparez la valeur en litres par cycle sur l’étiquette ou la fiche technique. Si cette information manque sur la fiche produit, demandez-la avec la référence : nous ne voulons pas appliquer un chiffre moyen à tous les modèles.'],
  ['Combien d’électricité un appareil va-t-il consommer ?','Cela dépend du modèle et de votre fréquence d’utilisation. Pour un lave-linge, si l’étiquette indique des kWh pour 100 cycles, multipliez cette valeur par le nombre de cycles prévu puis divisez par 100 pour estimer les kWh. Le coût dépend ensuite de votre tarif d’électricité et du programme choisi.'],
  ['Comment choisir un réfrigérateur adapté à ma cuisine ?','Comparez le volume utile et le type de froid, puis mesurez la hauteur, la largeur et la profondeur de l’emplacement. Pensez à l’ouverture des portes et aux dégagements. Si une dimension ou un volume manque sur la fiche, demandez la fiche technique avant de choisir.'],
  ['Combien d’années un appareil peut-il durer ?','Il n’existe pas de durée fixe valable pour tous les appareils. L’usage, l’installation, l’entretien et la disponibilité des pièces influencent sa durée de service. La garantie est une couverture distincte : vérifiez ses conditions pour la référence choisie.'],
  ['Quelle garantie est comprise avec un appareil ?','La durée et la couverture dépendent de la référence. Demandez la confirmation de la durée, des pièces couvertes, de la main-d’œuvre et des exclusions avant commande. Les modalités de SAV sont précisées avec le magasin.'],
  ['Quels sont les délais de livraison ?','À titre indicatif, le délai annoncé est de 24 h pour les commandes au détail et de 48 h pour les commandes en gros. Le délai exact est confirmé selon la ville, la disponibilité et la quantité commandée.'],
  ['Proposez-vous des équipements pour hôtels et projets immobiliers ?','Oui. Aura Volt prépare des sélections et des devis pour les revendeurs, les promoteurs immobiliers et les hôtels, selon les équipements et les quantités nécessaires. L’installation peut être étudiée pour les projets immobiliers.']
];
export default function Home(){return <>
<KitchenHero>
  <div className="hero-editorial-copy">
    <h1 id="home-title"><span>L’électroménager</span> <span>à prix compétitifs.</span> <span>Au Maroc.</span></h1>
    <p>Vente en gros et au détail.<br/>Un savoir-faire familial depuis 1970.</p>
    <Link href="/produits/">Explorer le catalogue</Link>
  </div>
</KitchenHero>
<HeroPromoBanner desktop/>
<div id="home-content" className="home-content">
<div className="intro-line container"><p>Le bon équipement, <strong>au juste prix.</strong></p><span>Vente en gros & au détail</span></div>

<HomeCatalogue/>
<section className="professional-section"><div className="container pro-inner"><div className="pro-intro"><span className="eyebrow">AURA VOLT · DEPUIS 1970</span><h2>Achetez mieux.<br/>Développez votre activité.</h2><p>Des tarifs professionnels compétitifs pour approvisionner votre magasin ou équiper vos projets. Nous adaptons notre offre à vos références, vos volumes et votre budget.</p><Link className="button light" href="/professionnels/">Découvrir nos offres professionnelles</Link><small>Vente en gros · Livraison annoncée sous 48 h</small></div><div className="pro-list">{[[Store,'Revendeurs & magasins','Des prix de gros compétitifs pour soutenir votre marge et votre compétitivité.','revendeurs'],[Building2,'Promoteurs immobiliers','Des équipements coordonnés et une installation étudiée selon votre chantier.','promoteurs-immobiliers'],[BedDouble,'Hôtels & riads','Des solutions pensées pour les chambres, cuisines et espaces communs.','hotels-riads']].map(([Icon,title,text,slug],i)=>{const I=Icon as typeof Store;return <Link href={'/professionnels/'+slug+'/'} key={i}><I size={30} strokeWidth={1.25}/><div><h3>{String(title)}</h3><p>{String(text)}</p></div><ChevronRight size={20}/></Link>})}</div></div></section>
<section className="faq-home container" aria-labelledby="faq-title">
  <div className="faq-home-intro">
    <span className="eyebrow">QUESTIONS FRÉQUENTES</span>
    <h2 id="faq-title">Les réponses avant de choisir.</h2>
    <p>Budget, consommation, capacité, livraison ou garantie : retrouvez les informations utiles avant de choisir.</p>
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
