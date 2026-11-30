import Link from 'next/link';
import {notFound} from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import {families} from '@/lib/families';
import {products} from '@/lib/catalogue';
import {pageMeta} from '@/lib/seo';
import {breadcrumbs} from '@/lib/structured-data';
import {serviceCities,serviceCity} from '@/lib/service-cities';

type Props={params:Promise<{city:string}>};
export function generateStaticParams(){return serviceCities.map(city=>({city:city.slug}))}
async function current({params}:Props){const {city}=await params;return serviceCity(city)??notFound()}
export async function generateMetadata(props:Props){
  const city=await current(props);
  return pageMeta('/electromenager/'+city.slug+'/',
    'Électroménager à '+city.name+' | Aura Volt',
    'Découvrez les catégories d’électroménager Aura Volt à '+city.name+'. Comparez les modèles, puis vérifiez le prix, le stock et le délai selon votre adresse.');
}
export default async function Page(props:Props){
  const city=await current(props);
  const availableFamilies=families.filter(f=>products.some(p=>p.family===f.slug));
  return <article className="container page-section article city-seo">
    <div className="breadcrumbs"><Link href="/">Accueil</Link><span>/</span><Link href="/livraison-zones/">Zones de livraison</Link><span>/</span>{city.name}</div>
    <JsonLd data={breadcrumbs([{name:'Accueil',path:'/'},{name:'Zones de livraison',path:'/livraison-zones/'},{name:'Électroménager à '+city.name,path:'/electromenager/'+city.slug+'/'}])}/>
    <span className="eyebrow">AURA VOLT · ÉLECTROMÉNAGER AU MAROC</span>
    <h1>Électroménager à {city.name}</h1>
    <p className="page-lead">Vous cherchez un appareil électroménager à {city.name} ? Parcourez les catégories du catalogue Aura Volt, comparez les références et demandez la confirmation du prix, du stock et de la livraison selon votre adresse.</p>
    <section>
      <h2>Nos catégories disponibles pour {city.name}</h2>
      <p>Choisissez une famille de produits pour voir les modèles et les caractéristiques publiés au catalogue. La disponibilité de chaque référence est à confirmer avant la commande.</p>
      <ul className="city-category-list">{availableFamilies.map(f=><li key={f.slug}><Link href={'/'+f.slug+'/'}>{f.name} à {city.name}</Link></li>)}</ul>
      <p><Link href="/produits/">Voir tout le catalogue électroménager</Link></p>
    </section>
    <section>
      <h2>Livraison d’électroménager à {city.name}</h2>
      <p>{city.name} fait partie des villes ciblées par Aura Volt pour les commandes des particuliers. Le délai indicatif annoncé est de 24 h, sous réserve du stock, de la référence choisie et de la confirmation de l’adresse. Les frais et la date sont confirmés avec votre demande.</p>
      <p>Pour préparer la livraison, indiquez votre quartier, l’adresse complète, l’étage et les conditions d’accès. Pour un achat professionnel ou une commande en quantité, demandez une proposition adaptée.</p>
      <Link className="button" href={'/demande-de-devis/?ville='+encodeURIComponent(city.name)}>Demander un prix à {city.name}</Link>
    </section>
    <section className="city-faq">
      <h2>Questions fréquentes</h2>
      <details><summary>Quels appareils peut-on demander à {city.name} ?</summary><p>Les familles affichées ci-dessus correspondent aux catégories présentes au catalogue. Ouvrez une catégorie pour consulter ses références et caractéristiques.</p></details>
      <details><summary>La livraison à {city.name} est-elle toujours faite en 24 h ?</summary><p>24 h est un délai indicatif. Il dépend de la disponibilité du produit, de l’adresse et de la confirmation du magasin.</p></details>
      <details><summary>Comment vérifier le prix et le stock ?</summary><p>Envoyez les références souhaitées et votre adresse via la demande de devis. Aura Volt pourra confirmer le prix, le stock et les modalités de livraison.</p></details>
    </section>
    <nav className="related"><Link href="/livraison-zones/">Toutes les zones de livraison</Link><Link href="/contact/">Contacter Aura Volt</Link></nav>
  </article>;
}
