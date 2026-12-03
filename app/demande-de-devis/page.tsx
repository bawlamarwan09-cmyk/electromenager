import {staticMeta} from '@/lib/seo';
import ContactForm from '@/components/ContactForm';

export const metadata=staticMeta('/demande-de-devis/');

type PageProps={searchParams:Promise<{[key:string]:string|string[]|undefined}>};

export default async function Page({searchParams}:PageProps){
 const params=await searchParams;
 const checkout=params.objet==='commande';

 return <div className={`quote-page${checkout?' checkout-page':''}`}>
  <div className="container quote-page-intro">
   <span className="eyebrow">{checkout?'AURA VOLT · VOTRE COMMANDE':'AURA VOLT · À VOTRE ÉCOUTE'}</span>
   <h1>{checkout?'Finaliser ma commande':'Votre demande, simplement.'}</h1>
   <p>{checkout?'Renseignez vos coordonnées et votre adresse de livraison. Notre équipe vous recontactera pour confirmer votre commande. Aucun paiement en ligne.':'Un appareil pour la maison ou plusieurs équipements pour votre projet ? Dites-nous ce qu’il vous faut et nous préparerons une réponse adaptée.'}</p>
  </div>
  <div className="container quote-page-grid">
   <aside className="quote-page-aside">
    <span className="eyebrow">{checkout?'VOTRE COMMANDE':'COMMENT ÇA MARCHE'}</span>
    <h2>{checkout?'Vos produits, puis vos coordonnées.':'Un échange clair, du choix à la livraison.'}</h2>
    <ol>
     <li><strong>{checkout?'Vérifiez votre sélection':'Décrivez votre besoin'}</strong><span>{checkout?'Les produits et quantités de votre panier sont transmis avec la demande.':'Référence, quantité et ville de livraison.'}</span></li>
     <li><strong>{checkout?'Indiquez où vous livrer':'Nous vérifions votre sélection'}</strong><span>{checkout?'Ajoutez votre nom, téléphone, ville et adresse complète.':'Disponibilité, prix et conditions selon votre demande.'}</span></li>
     <li><strong>{checkout?'Nous confirmons avec vous':'Nous vous recontactons'}</strong><span>{checkout?'Nous validons le prix, le stock et les modalités de livraison avant de confirmer.':'Vous confirmez votre choix avant toute commande.'}</span></li>
    </ol>
    <p className="quote-page-note">{checkout?'Cette demande ne déclenche aucun paiement. Votre commande sera confirmée par Aura Volt après vérification.':'Aucun paiement en ligne. Votre demande est enregistrée dans le suivi commercial Aura Volt.'}</p>
   </aside>
   <div className="quote-page-form">
    <div className="quote-page-form-heading">
     <span className="eyebrow">{checkout?'COORDONNÉES CLIENT':'FORMULAIRE'}</span>
     <h2>{checkout?'Informations de livraison':'Parlez-nous de votre projet.'}</h2>
     <p>Les champs marqués * sont obligatoires.</p>
    </div>
    <ContactForm initialObjet={checkout?'commande':'devis'}/>
   </div>
  </div>
 </div>;
}
