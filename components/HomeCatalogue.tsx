import Link from 'next/link';
import Image from 'next/image';
import {Fragment} from 'react';
import {families} from '@/lib/families';
import {brands,money,products,type Product} from '@/lib/catalogue';
import ProductPhoto from './ProductPhoto';

function Shelf({title,items,href}:{title:string;items:Product[];href?:string}) {
  if (!items.length) return null;
  return <section className="merch-section">
    <div className="merch-heading"><h2>{title}</h2>{href && <Link href={href}>Tout voir ›</Link>}</div>
    <div className="merch-track" tabIndex={0} aria-label={title}>{items.map(p=>
      <Link className="merch-item" key={p.slug} href={`/produits/${p.slug}/`} prefetch={false}>
        <div className="merch-photo"><ProductPhoto productSlug={p.slug} image={p.image} alt=""/>{p.discount>0 && <b>−{p.discount} %</b>}</div>
        <small>{brands[p.brand]}</small><h3>{p.name}</h3>
        <p>{Object.values(p.specs).slice(0,2).join(' · ')}</p>
        <strong>{money(p.price)}</strong> {p.discount>0 && <del>{money(p.originalPrice)}</del>}
      </Link>)}</div>
  </section>;
}
const brandMarks=[["venezia","Venezia","https://www.venezia.ma/images/venezia-logo.png"],["techvision","Techvision","https://images.digitronics.ma/brands/techvision.webp"],["elexia","Elexia","https://images.digitronics.ma/brands/elexia.webp"],["kenz","Kenz","https://images.digitronics.ma/brands/kenz-mark.webp"],["goldenstar","Golden Star","https://images.digitronics.ma/brands/golden-star.webp"],["ariston","Ariston","https://images.digitronics.ma/brands/ariston.webp"],["hisense","Hisense","https://images.digitronics.ma/brands/hisense.webp"],["lg","LG","https://images.digitronics.ma/brands/lg.webp"],["siera","Siera","https://images.digitronics.ma/brands/siera.webp"],["roch","Roch","https://images.digitronics.ma/brands/roch.webp"],["regal","Regal","https://images.digitronics.ma/brands/regal.webp"],["bonomi","Bonomi","https://bonomi.ma/wp-content/uploads/2020/11/logo.png"],["junkers-bosch","Junkers Bosch","https://cdn.simpleicons.org/bosch/EA0016"]];
function BrandShowcase(){return <section className="brand-showcase" aria-label="Marques disponibles chez Aura Volt">
<div className="container brand-showcase-head"><span className="eyebrow">LES MARQUES DU CATALOGUE</span><p>Des références pour la maison et les professionnels.</p></div>
<div className="brand-marquee"><div className="brand-track">
<div className="brand-set">{brandMarks.map(([slug,name,src])=><Link className="brand-logo-link" href={'/marques/'+slug+'/'} key={slug} aria-label={'Découvrir la marque '+name}><Image className="brand-logo" src={src} alt="" width={200} height={80} sizes="175px" loading="lazy" unoptimized={src.startsWith('https://cdn.simpleicons.org/')}/></Link>)}</div>
<div className="brand-set" aria-hidden="true">{brandMarks.map(([slug,name,src])=><span className="brand-logo-link" key={slug}><Image className="brand-logo" src={src} alt="" width={200} height={80} sizes="175px" loading="lazy" unoptimized={src.startsWith('https://cdn.simpleicons.org/')}/></span>)}</div>
</div></div></section>}
export default function HomeCatalogue() {
  // A short shelf feels unfinished. New categories join the homepage once they
  // have enough products; they remain accessible in the full catalogue before then.
  const minHomepageProducts=5;
  const groups=families.map(f=>({...f,items:products.filter(p=>p.family===f.slug)}))
    .filter(f=>f.items.length>=minHomepageProducts)
    .sort((a,b)=>Number(b.univers==='petit')-Number(a.univers==='petit'));
  return <div className="container home-merch">
    <section><div className="merch-heading"><h2>Découvrir nos catégories</h2><Link href="/gros-electromenager/">Gros électroménager ›</Link><Link href="/produits/">Tout le catalogue ›</Link></div>
      <div className="merch-track merch-categories" tabIndex={0} aria-label="Catégories">{groups.map(f=>
        <Link key={f.slug} href={`/${f.slug}/`}><ProductPhoto productSlug={(f.items.find(p=>p.image&&!p.image.includes('/catalogue-real/'))||f.items[0])?.slug} image={(f.items.find(p=>p.image&&!p.image.includes('/catalogue-real/'))||f.items[0])?.image} alt=""/><strong>{f.name}</strong></Link>)}</div></section>
    {groups.map(f=><Fragment key={f.slug}><Shelf title={f.name} items={f.items.slice(0,8)} href={`/${f.slug}/`}/>{f.slug==='televiseurs'&&<BrandShowcase/>}</Fragment>)}
    <Shelf title="Offres du moment" items={products.filter(p=>p.discount>0 && p.price!==null)}/>
  </div>;
}
