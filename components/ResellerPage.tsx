import Link from 'next/link';
import {ArrowRight,Package,Truck,ShieldCheck,Store,CheckCircle2,FileText,Wallet,Layers} from 'lucide-react';
import {getStorefront} from '@/lib/storefront-server';
import ProductPhoto from './ProductPhoto';
import ResellerForm from './ResellerForm';
import ResellerBrandMarquee from './ResellerBrandMarquee';
import ResellerQuoteButton from './ResellerQuoteButton';
import './reseller.css';

const categories=[
 ['refrigerateurs','Réfrigérateurs','refrigerateur-venezia-m480n-480-l-no-frost'],
 ['machines-a-laver','Lave-linge','lave-linge-fresh-wm-9000tl'],
 ['televiseurs','Téléviseurs','tv-hisense-32-pouces-a4'],
 ['plaques-de-cuisson','Cuisson','plaque-de-cuisson-active-chef-h4-60es3'],
 ['machines-a-cafe','Machines à café','machine-a-cafe-expresso-koln-mk-718-20-bars'],
 ['chauffe-eau','Chauffe-eau','chauffe-eau-electrique-roch-rwh-50l-h-50-l'],
 ['aspirateurs','Aspirateurs','aspirateur-filaire-best-mark-asp120'],
 ['fours-posables','Fours posables','four-posable-itimat-double-glass-turbo-fan'],
] as const;
const faq=[
 ['Quel est le montant minimum pour acheter en gros ?','Le minimum de commande professionnelle est de 50 000 DH. Les références, quantités et tarifs sont confirmés sur devis avant validation.'],
 ['Comment connaître les prix de gros Aura Volt ?','Sélectionnez les produits qui vous intéressent et indiquez les quantités souhaitées. Nous préparons un devis professionnel selon les références et les conditions de la commande.'],
 ['Comment comparer les tarifs de deux fournisseurs ?','Comparez la même référence, les quantités, les taxes, la livraison et les conditions de garantie. Un prix unitaire seul ne suffit pas à connaître le coût total de votre commande.'],
 ['Puis-je mélanger plusieurs marques et catégories ?','Vous pouvez demander un assortiment multimarque : froid, lavage, cuisson, TV et petit électroménager. La composition du lot est confirmée selon les disponibilités.'],
 ['Livrez-vous les commandes de gros au Maroc ?','La livraison en gros est annoncée en 48 h, selon les disponibilités et la destination. Indiquez votre ville et les quantités pour obtenir les conditions exactes.'],
 ['Quelle garantie accompagne les produits ?','La durée et les conditions de garantie et de SAV sont précisées pour chaque référence. Demandez-les avec votre devis professionnel.'],
 ['Comment devenir client professionnel Aura Volt ?','Indiquez le nom de votre magasin, votre ville, votre téléphone, votre budget et les références recherchées. Notre équipe pourra vous recontacter pour préparer votre commande.']
];
export default function ResellerPage({live}:{live:boolean}){
 const data=getStorefront();
 const selected=categories.flatMap(([slug,name,preferred])=>{
  const items=data.products.filter(p=>p.family===slug);
  const product=items.find(p=>p.slug===preferred&&p.image)||items.find(p=>p.image&&!p.image.includes('/catalogue-real/'));
  return product?[{slug,name,product,count:items.length}]:[];
 });
 const brands=Object.entries(data.brands).filter(([slug])=>slug!=='marque-a-confirmer'&&data.products.some(p=>p.brand===slug)).map(([slug,name])=>({slug,name}));
 const featured=selected.filter(p=>['refrigerateurs','machines-a-laver','televiseurs'].includes(p.slug));
 return <div className="rv rv-v2">
 <section className="rv-hero"><div className="rv-wrap">
  <div className="rv-crumb"><Link href="/professionnels/">Professionnels</Link> / Revendeurs & magasins</div>
  <div className="rv-hero-grid"><div>
   <span className="rv-kicker">VENTE EN GROS · RÉSERVÉE AUX PROFESSIONNELS</span>
   <h1>Grossiste en électroménager <em>au Maroc.</em></h1>
   <p className="rv-price-promise">Achetez au prix de gros. Vendez au prix juste.</p>
   <p className="rv-hero-description">Réapprovisionnez votre magasin avec une offre multimarque et des tarifs professionnels compétitifs. Aura Volt vous accompagne depuis 1970.</p>
   <div className="rv-actions"><a className="rv-primary" href="#demande-professionnelle">Obtenir mon tarif revendeur <ArrowRight size={18}/></a><a className="rv-link" href="#catalogue-professionnel">Voir les produits <ArrowRight size={16}/></a></div>
  </div><div className="rv-hero-art" aria-label="Sélection du catalogue Aura Volt">{featured.map(p=><div key={p.slug} className={'rv-hero-product rv-hero-'+p.slug}><ProductPhoto image={p.product.image} alt={p.product.name} priority/></div>)}<div className="rv-hero-caption">SÉLECTION MULTIMARQUE</div></div></div>
  <div className="rv-facts"><div><strong>50 000 DH</strong><span>Minimum de commande en gros</span></div><div><strong>48 h*</strong><span>Livraison en gros</span></div><div><strong>Depuis 1970</strong><span>Savoir-faire familial</span></div></div><small>* Selon disponibilité et destination, à confirmer sur devis.</small>
 </div></section>
 <ResellerBrandMarquee brands={brands}/>
 <section id="catalogue-professionnel" className="rv-wrap rv-section">
  <div className="rv-heading rv-left-heading"><div><span className="rv-kicker">CATALOGUE PROFESSIONNEL</span><h2>Quels produits souhaitez-vous acheter en gros ?</h2><p>Explorez les catégories ou demandez directement le tarif d’une référence.</p></div><Link className="rv-outline" href="/produits/">Tout le catalogue <ArrowRight size={17}/></Link></div>
  <div className="rv-categories rv-category-cards">{selected.map(({slug,name,product,count})=><article key={slug}><Link className="rv-cat-link" href={'/'+slug+'/'}><div className="rv-photo"><ProductPhoto image={product.image} alt={product.name}/></div><div className="rv-cat-meta"><h3>{name}</h3><span>{count} fiche{count>1?'s':''} au catalogue <ArrowRight size={15}/></span></div></Link><div className="rv-cat-bottom"><Link href={'/produits/'+product.slug+'/'} className="rv-reference">{product.name}</Link><ResellerQuoteButton product={product.name}/></div></article>)}</div>
  <p className="rv-catalogue-note">Exemples de références du catalogue. Prix professionnels et disponibilité à confirmer sur devis.</p>
 </section>
 <section className="rv-benefits rv-price-commercial"><div className="rv-wrap rv-section">
  <div className="rv-price-content"><span className="rv-kicker">VOTRE AVANTAGE COMMERCIAL</span><h2>Des prix de gros pensés pour votre rentabilité.</h2><p>Votre coût d’achat influence votre marge. Demandez une offre par référence et quantité, comparez le coût complet de votre commande et choisissez l’assortiment adapté à vos clients.</p><a className="rv-primary" href="#demande-professionnelle">Comparer mon devis professionnel <ArrowRight size={17}/></a></div>
  <div className="rv-benefit-grid">{[[Wallet,'Prix professionnels','Tarifs selon les références et les volumes.'],[Layers,'Choix multimarque','Plusieurs catégories pour constituer votre commande.'],[Truck,'Livraison','Organisation selon votre ville et la disponibilité.'],[ShieldCheck,'Garantie & SAV','Conditions précisées selon le produit.']].map(([Icon,title,desc])=>{const I=Icon as typeof Package;return <article key={String(title)}><I size={27} strokeWidth={1.5}/><h3>{String(title)}</h3><p>{String(desc)}</p></article>})}</div>
 </div></section>
 <section className="rv-wrap rv-section rv-order-section"><div className="rv-heading"><span className="rv-kicker">COMMENT ACHETER EN GROS ?</span><h2>Votre commande professionnelle en 3 étapes.</h2></div><div className="rv-steps">{[['Sélectionnez vos produits','Choisissez les catégories, références et quantités.'],['Recevez votre devis','Tarifs professionnels, disponibilité et livraison.'],['Confirmez votre commande','Validez la sélection et les conditions convenues.']].map(([t,d],i)=><article key={t}><span>0{i+1}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section>
 <section id="demande-professionnelle" className="rv-contact"><div className="rv-wrap rv-contact-grid"><div><span className="rv-kicker">DEMANDE DE TARIFS REVENDEURS</span><h2>Recevez une offre de gros adaptée à votre magasin.</h2><p>Partagez votre besoin et comparez nos conditions avant de vous engager.</p><div className="rv-contact-note"><Store size={23}/><div><strong>Pour les magasins et revendeurs</strong><p>Commandes professionnelles dès 50 000 DH.</p></div></div><div className="rv-contact-note"><FileText size={23}/><div><strong>Devis par référence et quantité</strong><p>Précisez les produits et la ville de livraison.</p></div></div><div className="rv-contact-note"><CheckCircle2 size={23}/><div><strong>Sans obligation de commande</strong><p>Validez uniquement après avoir reçu les conditions.</p></div></div></div><ResellerForm live={live}/></div></section>
 <section className="rv-wrap rv-section rv-faq"><div><span className="rv-kicker">QUESTIONS FRÉQUENTES</span><h2>Tout savoir sur la vente en gros d’électroménager.</h2><Link href="/conseils/choisir-fournisseur-electromenager/">Comment choisir son fournisseur ? <ArrowRight size={16}/></Link><br/><Link href="/garantie-sav/">Garantie et service après-vente <ArrowRight size={16}/></Link><br/><Link href="/livraison-installation/">Livraison et installation <ArrowRight size={16}/></Link></div><div>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
 <section className="rv-wrap rv-other"><h2>Vous équipez un autre type de projet ?</h2><div><Link href="/professionnels/promoteurs-immobiliers/">Promoteurs immobiliers <ArrowRight size={17}/></Link><Link href="/professionnels/hotels-riads/">Hôtels & riads <ArrowRight size={17}/></Link></div></section>
 </div>
}
