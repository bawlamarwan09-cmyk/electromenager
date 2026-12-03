'use client';
import {useCatalogue} from './CatalogueProvider';
import {money} from '@/lib/catalogue-utils';
import {useEffect,useState} from 'react';
import {CheckCircle2} from 'lucide-react';
import {useQuote} from './Shell';

export default function ContactForm(){
 const {products}=useCatalogue();
 const quote=useQuote();
 const {items}=quote;
 const [city,setCity]=useState(''),[deliveryAddress,setDeliveryAddress]=useState(''),[profile,setProfile]=useState('particulier');
 const [busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState('');
 const [quantity,setQuantity]=useState('1'),[objet,setObjet]=useState('devis'),[reference,setReference]=useState('');
 const [selectedSlug,setSelectedSlug]=useState(''),[receipt,setReceipt]=useState('');
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  setCity(params.get('ville')||'');
  const requestedQuantity=Number(params.get('quantite'));
  if(Number.isInteger(requestedQuantity)&&requestedQuantity>=1&&requestedQuantity<=999)setQuantity(String(requestedQuantity));
  const obj=params.get('objet');
  if(obj&&['devis','catalogue','disponibilite','commande'].includes(obj))setObjet(obj);
  const product=products.find(p=>p.slug===params.get('produit'));
  if(product){setReference(product.name);setSelectedSlug(product.slug);setObjet('devis');setProfile('revendeur')}
  const p=params.get('profil');
  if(p&&['revendeur','promoteur','hotel','particulier'].includes(p))setProfile(p);
 },[products]);
 const counts=new Map<string,number>();
 for(const slug of items)counts.set(slug,(counts.get(slug)||0)+1);
 const cartProducts=[...counts.entries()].map(([slug,count])=>({product:products.find(p=>p.slug===slug),count})).filter((x):x is {product:typeof products[number];count:number}=>!!x.product);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;
  const form=e.currentTarget,fields=new FormData(form);
  const nextCounts=new Map(counts);
  const normalizedReference=reference.trim().toLocaleLowerCase('fr');
  const matchedProduct=products.find(p=>[p.name,p.slug].some(value=>value.trim().toLocaleLowerCase('fr')===normalizedReference));
  const referenceSlug=selectedSlug||matchedProduct?.slug||'';
  const requestedQuantity=Math.max(1,Math.min(999,Number(quantity)||1));
  if(referenceSlug)nextCounts.set(referenceSlug,(nextCounts.get(referenceSlug)||0)+requestedQuantity);
  if([...nextCounts.values()].some(count=>count>999)){setError('La quantité maximale est de 999 unités par produit.');return}
  const requestedItems=[...nextCounts.entries()].map(([slug,count])=>({slug,quantity:count}));
  const budget=Number(fields.get('budget'));
  if(objet==='devis'&&(!Number.isFinite(budget)||budget<50000)){setError('Le montant minimum pour une demande de devis est de 50 000 DH.');return}
  if(objet==='commande'&&!requestedItems.length){setError('Ajoutez d’abord un produit au panier pour commander.');return}
  const notes=[String(fields.get('message')||'').trim(),objet==='devis'?'Budget estimé : '+budget.toLocaleString('fr-MA')+' DH · Minimum requis : 50 000 DH':'',reference&&!referenceSlug?'Référence souhaitée : '+reference+' · Quantité : '+requestedQuantity:'',fields.get('date')?'Échéance souhaitée : '+String(fields.get('date')):'',objet==='catalogue'?'Demande de catalogue professionnel.':'',objet==='disponibilite'?'Demande de confirmation de disponibilité.':''].filter(Boolean).join('\n');
  setBusy(true);setError('');
  try{
   const res=await fetch('/api/store-requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    type:objet==='commande'?'order':'quote',customerType:profile,name:String(fields.get('nom')||''),company:String(fields.get('entreprise')||''),
    city:String(fields.get('ville')||''),deliveryAddress,phone:String(fields.get('telephone')||''),email:String(fields.get('email')||''),message:notes,
    items:selectedSlug?[{slug:selectedSlug,quantity:requestedQuantity}]:requestedItems,consent:fields.get('consent')==='on',website:String(fields.get('website')||'')
   })});
   const data=await res.json().catch(()=>({}));
   if(!res.ok)throw new Error('Envoi impossible');
   setReceipt(data.reference||'');quote.clear();setSent(true);
   try{if(localStorage.getItem('av-audience-consent')==='yes'){const w=window as Window & {gtag?:(...args:unknown[])=>void};w.gtag?.('event',objet==='commande'?'purchase_intent':'generate_lead',{request_type:objet==='commande'?'order':'quote'})}}catch{}
  }catch{setError('Votre demande n’a pas pu être envoyée. Vérifiez les informations et réessayez.')}finally{setBusy(false)}
 }
 if(sent)return <section className="success" aria-live="polite"><CheckCircle2 size={44}/><h2>{objet==='commande'?'Votre demande de commande est enregistrée.':'Votre demande est enregistrée.'}</h2><p>Référence : <strong>{receipt}</strong></p><p>Notre équipe vous recontactera pour confirmer les prix, la disponibilité et les modalités de livraison.</p><button className="text-button" onClick={()=>{setSent(false);setReceipt('')}}>Envoyer une autre demande</button></section>;
 return <form onSubmit={submit} className="contact-form">
  <label>Votre demande<select value={objet} onChange={e=>setObjet(e.target.value)}><option value="devis">Demander un devis</option><option value="commande">Commander les produits du panier</option><option value="catalogue">Recevoir le catalogue professionnel</option><option value="disponibilite">Vérifier la disponibilité</option></select></label>
  {objet==='commande'&&<p className="fine">Votre demande sera confirmée par Aura Volt après vérification du prix, du stock et de la livraison. Aucun paiement en ligne n’est effectué ici.</p>}
  <label>Référence souhaitée<input name="ref" value={reference} onChange={e=>{setReference(e.target.value);setSelectedSlug('')}} placeholder="Produit ou référence"/></label>
  {!!reference&&<div className="form-row"><label>Produit demandé<input value={reference} readOnly aria-label="Produit demandé"/></label><label>Quantité souhaitée<input name="quantite" type="number" min="1" max="999" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label></div>}
  {objet==='devis'&&<label>Budget estimé (DH) · minimum 50 000 DH<input name="budget" type="number" min="50000" step="1000" required defaultValue="50000"/></label>}
  {cartProducts.length>0&&<div className="selection-summary"><strong>Votre panier</strong>{cartProducts.map(({product,count})=><p key={product.slug}>{product.name} × {count} · {money(product.price)}</p>)}</div>}
  <label>Vous êtes<select value={profile} onChange={e=>setProfile(e.target.value)}><option value="particulier">Un particulier</option><option value="revendeur">Revendeur / magasin</option><option value="promoteur">Promoteur immobilier</option><option value="hotel">Hôtel / riad</option></select></label>
  <div className="form-row"><label>Nom complet *<input name="nom" autoComplete="name" required maxLength={100}/></label><label>Ville *<input name="ville" value={city} onChange={e=>setCity(e.target.value)} autoComplete="address-level2" required maxLength={100}/></label></div>
  {profile!=='particulier'&&<label>Entreprise *<input name="entreprise" autoComplete="organization" required maxLength={150}/></label>}{objet==='commande'&&<label>Adresse de livraison *<textarea value={deliveryAddress} onChange={e=>setDeliveryAddress(e.target.value)} required maxLength={500} rows={2} autoComplete="street-address" placeholder="Rue, quartier, ville"/></label>}
  <div className="form-row"><label>Email *<input name="email" type="email" autoComplete="email" required maxLength={150}/></label><label>Téléphone *<input name="telephone" type="tel" autoComplete="tel" pattern="[+0-9 ()-]{8,22}" title="Saisissez un numéro de téléphone valide." required/></label></div>
  <label>Parlez-nous de votre besoin<textarea name="message" rows={4} maxLength={3000} placeholder="Produits, quantités, budget estimé, ville de livraison…"/></label>
  <div aria-hidden="true" style={{position:'absolute',left:'-10000px',width:1,height:1,overflow:'hidden'}}><label>Site web<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
  {profile==='revendeur'&&<p className="fine">Commande de gros à partir de 50 000 DH. Conditions à confirmer sur devis.</p>}
  <label className="checkbox"><input name="consent" type="checkbox" required/>J’accepte qu’Aura Volt utilise mes coordonnées pour traiter ma demande et me recontacter.</label>
  {error&&<p role="alert" className="rv-error">{error}</p>}
  <button type="submit" className="button" disabled={busy}>{busy?'Envoi en cours…':objet==='commande'?'Envoyer ma demande de commande':'Envoyer ma demande'}</button>
  <p className="fine">Votre demande sera enregistrée dans le suivi commercial d’Aura Volt.</p>
 </form>;
}
