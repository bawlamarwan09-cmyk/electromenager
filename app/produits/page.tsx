import {staticMeta} from '@/lib/seo';
import {Suspense} from 'react';
import Catalogue from '@/components/Catalogue';
import Link from 'next/link';
export const metadata=staticMeta('/produits/');
export default function Page(){return <div className="container catalogue-page"><div className="breadcrumbs"><Link href="/">Accueil</Link><span>/</span>Nos produits</div><div className="catalogue-page-heading"><span className="eyebrow">LE CATALOGUE AURA VOLT</span><h1>Électroménager à prix compétitifs</h1><p>Découvrez notre sélection pour la maison et les professionnels. Comparez les modèles par catégorie et par marque, puis demandez nos tarifs si le prix n’est pas affiché.</p></div><Suspense fallback={<p>Chargement du catalogue…</p>}><Catalogue/></Suspense></div>}
