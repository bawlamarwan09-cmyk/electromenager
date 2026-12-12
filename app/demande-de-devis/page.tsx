import {staticMeta} from '@/lib/seo';
import ContactForm from '@/components/ContactForm';

export const metadata={...staticMeta('/demande-de-devis/'),robots:{index:false,follow:true}};

type PageProps={searchParams:Promise<{[key:string]:string|string[]|undefined}>};

export default async function Page({searchParams}:PageProps){
 const params=await searchParams;
 if(params.objet==='commande')return <div className="checkout-page">
  <div className="container checkout-container">
   <h1>Finaliser ma commande</h1>
   <ContactForm key="commande" initialObjet="commande"/>
  </div>
 </div>;

 return <div className="quote-page">
  <div className="container quote-page-intro">
   <span className="eyebrow">AURA VOLT · À VOTRE ÉCOUTE</span>
   <h1>Votre demande, simplement.</h1>
   <p>Un appareil pour la maison ou plusieurs équipements pour votre projet ? Dites-nous ce qu’il vous faut et nous préparerons une réponse adaptée.</p>
  </div>
  <div className="container quote-page-grid">
   <aside className="quote-page-aside">
    <span className="eyebrow">COMMENT ÇA MARCHE</span>
    <h2>Un échange clair, du choix à la livraison.</h2>
    <ol>
     <li><strong>Décrivez votre besoin</strong><span>Référence, quantité et ville de livraison.</span></li>
     <li><strong>Nous vérifions votre sélection</strong><span>Disponibilité, prix et conditions selon votre demande.</span></li>
     <li><strong>Nous vous recontactons</strong><span>Vous confirmez votre choix avant toute commande.</span></li>
    </ol>
    <p className="quote-page-note">Aucun paiement en ligne. Votre demande est enregistrée dans le suivi commercial Aura Volt.</p>
   </aside>
   <div className="quote-page-form">
    <div className="quote-page-form-heading">
     <span className="eyebrow">FORMULAIRE</span>
     <h2>Parlez-nous de votre projet.</h2>
     <p>Les champs marqués * sont obligatoires.</p>
    </div>
    <ContactForm key="devis"/>
   </div>
  </div>
 </div>;
}
