'use client';
import Link from 'next/link';
import {ArrowRight,Minus,Plus,ShoppingBag,Trash2,X} from 'lucide-react';
import {money,type Product} from '@/lib/catalogue-utils';
import ProductPhoto from './ProductPhoto';

export default function CartDrawer({items,products,onClose,onRemove,onRemoveAll,onAdd,onClear}:{items:string[];products:Product[];onClose:()=>void;onRemove:(slug:string)=>void;onRemoveAll:(slug:string)=>void;onAdd:(slug:string)=>void;onClear:()=>void}){
 const counts=new Map<string,number>();
 for(const slug of items)counts.set(slug,(counts.get(slug)||0)+1);
 const lines=[...counts].map(([slug,quantity])=>({product:products.find(p=>p.slug===slug),quantity})).filter((line):line is {product:Product;quantity:number}=>!!line.product);
 const knownTotal=lines.every(({product})=>product.price!==null);
 const total=lines.reduce((sum,{product,quantity})=>sum+(product.price||0)*quantity,0);
 return <div className="overlay cart-overlay" onClick={onClose}><section className="drawer cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" onClick={event=>event.stopPropagation()}>
  <div className="cart-head"><div><span className="eyebrow">VOTRE SÉLECTION</span><h2 id="cart-title">Mon panier <span>{items.length}</span></h2><p>Vérifiez vos articles avant d’envoyer votre demande.</p></div><button autoFocus className="icon cart-close" aria-label="Fermer le panier" onClick={onClose}><X size={22}/></button></div>
  {!lines.length?<div className="cart-empty"><ShoppingBag size={42}/><h3>Votre panier est vide</h3><p>Découvrez les produits Aura Volt et ajoutez ceux qui vous intéressent.</p><Link className="button" href="/produits/" onClick={onClose}>Explorer les produits <ArrowRight size={18}/></Link></div>:
  <><div className="cart-list" aria-label="Articles dans le panier">{lines.map(({product,quantity})=><article className="cart-item" key={product.slug}>
   <Link className="cart-item-photo" href={`/produits/${product.slug}/`} onClick={onClose} aria-label={`Voir ${product.name}`}><ProductPhoto image={product.image} alt={product.name}/></Link>
   <div className="cart-item-content"><Link className="cart-item-title" href={`/produits/${product.slug}/`} onClick={onClose}>{product.name}</Link><span className="cart-item-price">{money(product.price)}{product.isDemo?' · prix illustratif':''}</span>
    <div className="cart-item-actions"><div className="cart-stepper"><button type="button" aria-label={`Retirer une unité de ${product.name}`} onClick={()=>onRemove(product.slug)}><Minus size={16}/></button><span aria-label={`Quantité : ${quantity}`}>{quantity}</span><button type="button" aria-label={`Ajouter une unité de ${product.name}`} disabled={quantity>=999} onClick={()=>onAdd(product.slug)}><Plus size={16}/></button></div><button type="button" className="cart-remove" aria-label={`Supprimer ${product.name} du panier`} onClick={()=>onRemoveAll(product.slug)}><Trash2 size={17}/></button></div>
   </div></article>)}</div>
   <div className="cart-bottom"><div className="cart-total"><span>{knownTotal?'Sous-total indicatif':'Prix à confirmer'}</span><strong>{knownTotal?money(total):'Sur demande'}</strong></div><p>Prix, disponibilité et livraison confirmés par notre équipe. Aucun paiement en ligne.</p><Link className="button cart-checkout" href="/demande-de-devis/?objet=commande" onClick={onClose}>Continuer ma commande <ArrowRight size={18}/></Link><Link className="cart-quote" href="/demande-de-devis/?objet=devis" onClick={onClose}>Demander un devis</Link><button type="button" className="cart-clear" onClick={onClear}>Vider le panier</button></div>
  </>}
 </section></div>;
}
