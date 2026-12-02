import {pageMeta} from '@/lib/seo';
import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import {families,universes} from '@/lib/families';
import {products} from '@/lib/catalogue';
import ProductPhoto from '@/components/ProductPhoto';

type Props={params:Promise<{univers:string}>};
export function generateStaticParams(){return Object.keys(universes).map(univers=>({univers}))}
async function current({params}:Props){const {univers}=await params;return generateStaticParams().find(item=>item.univers===univers)?.univers||notFound()}
export async function generateMetadata(props:Props){
 const key=await current(props);
 if(key==='gros')return pageMeta('/gros-electromenager/','Gros électroménager au Maroc','Découvrez nos appareils de froid, lavage et cuisson et les conseils pour préparer votre achat.');
 return pageMeta('/produits/univers/'+key+'/',universes[key]+' au Maroc','Comparez les familles de petit électroménager : préparation culinaire, café, entretien et cuisson. Choisissez selon vos usages et votre budget.');
}
export default async function Page(props:Props){
 const key=await current(props);
 if(key==='gros'){
  if(process.env.LIVE_CATALOGUE==='1')permanentRedirect('/gros-electromenager/');
  return <section className="container page-section"><h1>Gros électroménager au Maroc</h1><p>Retrouvez toutes nos catégories de froid, lavage et cuisson dans notre catalogue de gros électroménager.</p><Link href="/gros-electromenager/">Découvrir le gros électroménager Aura Volt</Link></section>
 }
 const categories=families.filter(f=>f.univers===key&&products.some(p=>p.family===f.slug));
 return <article className="container page-section article large-appliances-page">
 <nav className="breadcrumbs"><Link href="/produits/">Catalogue</Link><span>/</span>{universes[key]}</nav>
 <span className="eyebrow">AURA VOLT · ÉQUIPEMENT DU QUOTIDIEN</span><h1>{universes[key]} au Maroc</h1>
 <p className="page-lead">Découvrez les appareils de préparation culinaire, cuisson, café et entretien disponibles dans le catalogue. Comparez les caractéristiques par modèle et sélectionnez les appareils adaptés à votre budget.</p>
 <section><h2>Choisissez votre catégorie</h2><div className="large-appliance-grid">{categories.map(f=>{const p=products.find(p=>p.family===f.slug&&p.image);return <Link className="large-appliance-card" key={f.slug} href={'/'+f.slug+'/'}><div className="large-appliance-card-image"><ProductPhoto image={p?.image} alt={f.name}/></div><div className="large-appliance-card-copy"><h3>{f.name}</h3><span>Découvrir les modèles ›</span></div></Link>})}</div></section>
 <section><h2>Comment choisir votre petit électroménager ?</h2><p>Pour la préparation des repas, comparez la capacité du bol, les accessoires fournis, les fonctions et la facilité de nettoyage. Pour les appareils de cuisson, vérifiez les dimensions, les programmes et les matériaux des surfaces en contact avec les aliments.</p><p>Pour le café, choisissez selon le type de café utilisé, la fréquence de préparation et le coût des consommables. Pour l’entretien, comparez les brosses, la filtration, le poids et l’autonomie si l’appareil est sans fil. La puissance électrique seule ne suffit pas à mesurer les performances.</p></section>
 <section><h2>Prix, disponibilité et livraison</h2><p>Les prix affichés correspondent aux références renseignées. Si aucun tarif n’est indiqué, demandez le prix et la disponibilité du modèle choisi avant de commander. Vérifiez la garantie applicable, les accessoires inclus et les frais de livraison selon votre destination.</p><p>Pour les achats en quantité, préparez votre liste de références et de quantités et consultez notre offre revendeurs. Les conditions professionnelles sont confirmées sur devis.</p><nav className="related"><Link href="/conseils/">Guides de choix</Link><Link href="/livraison-installation/">Livraison et installation</Link><Link href="/professionnels/revendeurs/">Offre de gros</Link></nav></section>
 </article>
}
