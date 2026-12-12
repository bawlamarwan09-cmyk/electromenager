import {pageMeta} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import {breadcrumbs} from '@/lib/structured-data';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {families} from '@/lib/families';
import {products} from '@/lib/catalogue';
import BrandFilter from '@/components/BrandFilter';
import {universes} from '@/lib/families';

type Props={params:Promise<{family:string}>};
const categoryAdvice:Record<string,{intro:string;questions:[string,string][]}>={
 'mixeurs-plongeants':{intro:'Un mixeur plongeant permet de préparer soupes, sauces et purées directement dans un récipient adapté. Comparez le pied, la vitesse, les accessoires et les consignes de nettoyage.',questions:[['Mixeur plongeant ou blender ?','Le plongeant est pratique pour mixer dans un récipient ; le blender utilise un bol et peut convenir aux boissons et préparations selon ses fonctions.'],['Quelle puissance choisir ?','La puissance seule ne garantit pas le résultat. Vérifiez les vitesses, la durée maximale de fonctionnement et les aliments autorisés par le fabricant.'],['Pied inox ou plastique ?','Comparez la résistance à la chaleur, la facilité de démontage et le nettoyage selon la notice. Ne plongez pas le bloc moteur dans l’eau.'],['Quel prix et quelle disponibilité ?','Aucune référence confirmée n’est actuellement proposée dans cette catégorie. Consultez les autres appareils de préparation culinaire ou contactez le magasin.']]}
};
const coffeeSlug='machines-a-cafe';
const coffeeTitle='Machine à café expresso KOLN au Maroc';
const coffeeDescription='Comparez les machines à café expresso KOLN au Maroc : pression annoncée de 20 bars, réservoirs de 1,2 à 1,8 L et un modèle avec broyeur intégré. Consultez les fiches produits.';
export function generateStaticParams(){return families.map(f=>({family:f.slug}))}
async function current({params}:Props){const {family}=await params;return families.find(f=>f.slug===family)??notFound()}
export async function generateMetadata(props:Props){
  const f=await current(props);
  const available=products.some(p=>p.family===f.slug);
  if(f.slug==='televiseurs')return pageMeta('/televiseurs/','TV et Smart TV au Maroc – 32 à 65 pouces','Comparez les téléviseurs et Smart TV de 32 à 65 pouces : LED, QLED, Full HD et 4K. Découvrez LG, Hisense et autres marques. Demandez votre prix.',available);
  if(f.slug===coffeeSlug)return pageMeta('/machines-a-cafe/',coffeeTitle,coffeeDescription,available);
  return pageMeta(`/${f.slug}/`,f.name+' au Maroc',f.advice||`Découvrez notre sélection ${f.name.toLowerCase()} : marques, caractéristiques disponibles et demandes de prix pour particuliers et professionnels.`,available);
}
export default async function Page(props:Props){
  const f=await current(props);
  const isCoffee=f.slug===coffeeSlug;
  const isTv=f.slug==='televiseurs';
  const familyProducts=products.filter(p=>p.family===f.slug);
  const grinderModel=familyProducts.find(p=>Object.values(p.specs).some(value=>String(value).toLowerCase().includes('broyeur')));
  const lead=isCoffee
    ? 'Découvrez nos machines à café expresso KOLN au Maroc. Comparez la pression, la puissance, le volume du réservoir et les options propres à chaque référence.'
    : isTv ? 'Découvrez notre sélection de téléviseurs et Smart TV au Maroc : 32, 40, 43, 50, 55 et 65 pouces. Comparez les écrans LED, QLED, Full HD et 4K selon les modèles. Vente en gros et au détail, prix et disponibilité sur demande lorsque le tarif n’est pas affiché.' : f.advice||categoryAdvice[f.slug]?.intro;
  return <section className={"container page-section family-page " + (f.slug === "televiseurs" ? "tv-family-page" : "")}>
    <Link href="/produits/">Catalogue</Link><span> / </span><Link href={`/produits/univers/${f.univers}/`}>{universes[f.univers as keyof typeof universes]}</Link>
    <JsonLd data={breadcrumbs([{name:'Accueil',path:'/'},{name:'Produits',path:'/produits/'},{name:f.name,path:`/${f.slug}/`}])}/>
    <h1>{isCoffee?'Machine à café au Maroc':isTv?'Téléviseurs et Smart TV au Maroc':f.name}</h1><p className="page-lead">{lead}</p>
    {familyProducts.length?<BrandFilter key={f.slug} items={familyProducts}/>:<p role="status">Aucun modèle publié actuellement. Consultez le catalogue ou demandez la disponibilité au magasin.</p>}
    {categoryAdvice[f.slug]&&<section className="coffee-seo"><h2>Conseils pour choisir</h2>{categoryAdvice[f.slug].questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>}
    {isTv&&<section className="coffee-seo" aria-labelledby="tv-seo-title">
      <h2 id="tv-seo-title">Comment choisir votre téléviseur au Maroc ?</h2>
      <p>Comparez la taille en pouces, la définition et les fonctions connectées indiquées sur chaque fiche. Retrouvez notamment LG, Hisense, Elexia, KOLN, Recson, Star Vision, Techvision, Venezia et General Tecnomatic.</p>
      <h3>Questions fréquentes sur les TV et Smart TV</h3>
      <details><summary>Quel prix pour une TV 32, 43 ou 55 pouces au Maroc ?</summary><p>Le tarif dépend de la marque, du modèle et des fonctions. Consultez le prix affiché sur la fiche ou <Link href="/demande-de-devis/">demandez un devis</Link> si le tarif n’est pas renseigné.</p></details>
      <details><summary>Quelle taille de téléviseur choisir ?</summary><p>Les modèles de 32 ou 40 pouces conviennent souvent aux petits espaces. Comparez les modèles de 43, 50, 55 et 65 pouces pour une pièce plus grande, en tenant compte du recul disponible et des dimensions exactes.</p></details>
      <details><summary>Quelle différence entre Full HD, 4K et QLED ?</summary><p>Full HD et 4K désignent la définition de l’image. QLED désigne une technologie d’écran. Vérifiez ces deux caractéristiques séparément sur chaque fiche.</p></details>
      <details><summary>Peut-on acheter des téléviseurs en gros ?</summary><p>Oui, Aura Volt propose des offres sur devis pour revendeurs, hôtels et professionnels. <Link href="/professionnels/">Découvrez les offres professionnelles.</Link></p></details>
    </section>}
    {f.slug==='blenders'&&<section className="coffee-seo"><h2>Comment choisir un blender pour vos préparations ?</h2><p>Comparez la capacité du bol, la puissance indiquée et les commandes de chaque référence. La puissance seule ne détermine pas les préparations autorisées : vérifiez les fonctions et les limites précisées sur la fiche et la notice.</p><h3>Blender ou presse-agrumes ?</h3><p>Un blender mélange les ingrédients dans son bol. Pour presser des agrumes avec des cônes dédiés, comparez les <Link href="/presse-agrumes/">presse-agrumes</Link>, dont le <Link href="/produits/presse-agrumes-koln-sm-cj2/">KOLN SM-CJ2 à trois cônes interchangeables</Link>.</p><h3>Comment obtenir le prix et la disponibilité ?</h3><p>Consultez la fiche de la référence choisie ou transmettez le modèle, la quantité et votre ville dans une demande. Les tarifs et la disponibilité sont confirmés avant commande.</p></section>}
    {isCoffee&&<section className="coffee-seo" aria-labelledby="coffee-seo-title">
      <div className="coffee-seo-intro">
        <span className="eyebrow">MACHINES À CAFÉ EXPRESSO</span>
        <h2 id="coffee-seo-title">Comparez les machines à café selon votre usage.</h2>
        <p>Pour choisir une machine à café, comparez les caractéristiques de chaque fiche : pression annoncée, puissance et capacité du réservoir. Certains modèles de la sélection KOLN ajoutent une buse vapeur ou un broyeur intégré.</p>
      </div>
      <div className="coffee-seo-facts">
        <div><strong>20 bars</strong><span>pression annoncée sur les références concernées</span></div>
        <div><strong>1,2–1,8 L</strong><span>capacités de réservoir indiquées dans la sélection</span></div>
      </div>
      <div className="coffee-faq">
        <h2>Questions fréquentes sur les machines à café</h2>
        <details><summary>Quelle machine à café KOLN possède un broyeur intégré ?</summary><p>{grinderModel?<><Link href={`/produits/${grinderModel.slug}/`}>{grinderModel.name}</Link> est la référence de la sélection avec broyeur à grains intégré. Consultez sa fiche pour voir ses caractéristiques et son prix affiché.</>:'Vérifiez les fonctions indiquées sur chaque fiche produit.'}</p></details>
        <details><summary>Quel volume de réservoir choisir pour une machine à café ?</summary><p>Les modèles présents indiquent des réservoirs de 1,2 à 1,8 L. Choisissez selon votre fréquence d’utilisation et comparez la capacité propre à chaque référence.</p></details>
        <details><summary>Où consulter le prix d’une machine à café au Maroc ?</summary><p>Le prix s’affiche sur la fiche de chaque modèle lorsqu’il est renseigné. Pour confirmer le tarif et la disponibilité, contactez Aura Volt ou demandez un devis.</p></details>
      </div>
    </section>}
    <nav className="related">{f.guide&&<Link href={`/conseils/${f.guide}/`}>Consulter le guide de choix</Link>}<Link href="/demande-de-devis/">Demander un prix en quantité</Link><Link href="/livraison-installation/">Préparer la livraison</Link></nav>
  </section>;
}
