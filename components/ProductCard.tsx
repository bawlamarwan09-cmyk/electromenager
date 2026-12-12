'use client';
import {useCatalogue} from './CatalogueProvider';
import {money,type Product} from '@/lib/catalogue-utils';
import Link from 'next/link';
import {canonicalProductPath} from '@/lib/product-path';
import ProductPhoto from './ProductPhoto';
export default function ProductCard({product:p,headingLevel=2}:{product:Product;headingLevel?:2|3}){const {brands}=useCatalogue();const Heading=headingLevel===3?'h3':'h2';return <Link href={canonicalProductPath(`/produits/${p.slug}/`)} className="product-card"><div className="product-image">{p.isDemo&&<span className="product-tag">Collection démo</span>}<ProductPhoto productSlug={p.slug} image={p.image} alt={p.name}/><span className="product-discover">Découvrir</span></div><div className="product-info"><span className="category-label">{p.category} · {brands[p.brand]}</span><Heading className="product-card-title">{p.name}</Heading><p>{Object.entries(p.specs).slice(0,2).map(([,v])=>v).join(' · ')}</p><strong>{money(p.price)}</strong><small>{p.isDemo?'Prix indicatif fictif':'Prix et disponibilité à confirmer'}</small></div></Link>}
