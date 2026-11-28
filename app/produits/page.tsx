import {staticMeta} from '@/lib/seo';
import {Suspense} from 'react';
import Catalogue from '@/components/Catalogue';
import Link from 'next/link';
export const metadata=staticMeta('/produits/');
export default function Page(){return <div className="container catalogue-page"><div className="breadcrumbs"><Link href="/">Accueil</Link><span>/</span>Nos produits</div><div className="catalogue-page-heading"><span className="eyebrow">LE CATALOGUE AURA VOLT</span><h1>Nos produits</h1><p>Tout l’électroménager pour votre maison et vos projets. Trouvez votre équipement par catégorie et par marque.</p></div><Suspense fallback={<p>Chargement du catalogue…</p>}><Catalogue/></Suspense></div>}
