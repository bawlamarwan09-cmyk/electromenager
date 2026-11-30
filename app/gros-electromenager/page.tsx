import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import ProductPhoto from '@/components/ProductPhoto';
import {families} from '@/lib/families';
import {products} from '@/lib/catalogue';
import {staticMeta} from '@/lib/seo';
import {breadcrumbs} from '@/lib/structured-data';
export const metadata=staticMeta('/gros-electromenager/');
export default function Page(){
  const categories=families.filter(f=>f.univers==='gros'&&products.some(p=>p.family===f.slug));
  return <article className="container page-section article large-appliances-page">
    <nav className="breadcrumbs" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link><span>/</span><Link href="/produits/">Nos produits</Link><span>/</span><span aria-current="page">Gros électroménager</span></nav>
    <JsonLd data={breadcrumbs([{name:'Accueil',path:'/'},{name:'Nos produits',path:'/produits/'},{name:'Gros électroménager',path:'/gros-electromenager/'}])}/>
    <span className="eyebrow">AURA VOLT · ÉQUIPEMENT DE LA MAISON</span>
    <h1>Gros électroménager au Maroc</h1>
    <p className="page-lead">Découvrez les appareils de froid, lavage et cuisson du catalogue Aura Volt. Parcourez les catégories, comparez les caractéristiques disponibles et choisissez selon votre espace, votre usage et votre budget.</p>
    <section>
      <h2>Des prix accessibles. La qualité au rendez-vous.</h2>
      <p>Réfrigérateur, lave-linge, congélateur, cuisinière ou lave-vaisselle : chaque famille répond à un besoin différent. Consultez les références et les informations publiées sur leur fiche produit. Le prix, la disponibilité et les conditions de garantie sont confirmés pour le modèle choisi avant la commande.</p>
    </section>
    <section aria-labelledby="large-appliance-categories">
      <h2 id="large-appliance-categories">Choisissez une catégorie de gros électroménager</h2>
      <p>Explorez les familles disponibles pour trouver l’appareil qui convient à votre maison ou à votre projet.</p>
      <div className="large-appliance-grid">{categories.map(f=>{
        const product=products.find(p=>p.family===f.slug&&p.image);
        return <Link className="large-appliance-card" key={f.slug} href={'/'+f.slug+'/'}>
          <div className="large-appliance-card-image"><ProductPhoto image={product?.image} alt={f.name}/></div>
          <div className="large-appliance-card-copy"><h3>{f.name}</h3><span>Découvrir les modèles <b aria-hidden="true">›</b></span></div>
        </Link>;
      })}</div>
    </section>
    <section>
      <h2>Comment choisir le bon appareil ?</h2>
      <p>Mesurez l’emplacement et les accès, puis comparez la capacité, les dimensions, le type de froid ou de cuisson et les fonctions réellement nécessaires. Si une caractéristique ou une consommation n’apparaît pas sur la fiche, demandez-la avec la référence avant de décider.</p>
      <nav className="related"><Link href="/conseils/">Lire les guides de choix</Link><Link href="/livraison-zones/">Consulter les zones de livraison</Link><Link href="/demande-de-devis/">Demander un prix confirmé</Link></nav>
    </section>
  </article>;
}
