'use client';
import {useState, type FormEvent} from 'react';

export default function ProductRequestForm({slug,unavailable}:{slug:string;unavailable:boolean}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return;
  const fields=new FormData(event.currentTarget),quantity=Number(fields.get('quantity'));
  if(!Number.isInteger(quantity)||quantity<1||quantity>999){setError('Indiquez une quantité entre 1 et 999.');return}
  setBusy(true);setError('');
  try{
   const response=await fetch('/api/store-requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    type:'quote',customerType:'particulier',name:[fields.get('firstName'),fields.get('lastName')].map(value=>String(value||'').trim()).filter(Boolean).join(' '),
    city:String(fields.get('city')||''),deliveryAddress:String(fields.get('address')||''),phone:String(fields.get('phone')||''),email:'',message:'',
    items:[{slug,quantity}],consent:fields.get('consent')==='on',website:String(fields.get('website')||'')
   })});
   if(!response.ok)throw new Error('Request failed');
   const result=await response.json();
   setReceipt(String(result.reference||''));
  }catch{setError('Votre demande n’a pas pu être envoyée. Réessayez dans quelques instants.')}
  finally{setBusy(false)}
 }
 return <>
  <button type="button" className="pdp-secondary" aria-expanded={open} aria-controls="product-request-form" onClick={()=>{setOpen(value=>!value);setError('')}}>{unavailable?'Me renseigner sur ce modèle':'Demander ce produit'}</button>
  {open&&<div id="product-request-form" className="pdp-request-panel">
   {receipt?<div role="status" className="pdp-request-success"><strong>Votre demande a été enregistrée.</strong><p>Référence : {receipt}. Nous vous recontacterons pour confirmer la disponibilité et la livraison.</p><button type="button" onClick={()=>{setReceipt('');setOpen(false)}}>Fermer</button></div>:
   <form onSubmit={submit}>
    <h2>Demander ce produit</h2><p>Complétez vos coordonnées. Aucun paiement en ligne.</p>
    <div className="pdp-request-fields">
     <label>Prénom *<input name="firstName" autoComplete="given-name" required maxLength={49}/></label>
     <label>Nom *<input name="lastName" autoComplete="family-name" required maxLength={49}/></label>
     <label>Ville *<input name="city" autoComplete="address-level2" required maxLength={100}/></label>
     <label>Téléphone *<input name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9 ()-]{8,22}" title="Saisissez un numéro de téléphone valide." required maxLength={22}/></label>
     <label className="pdp-request-wide">Adresse *<input name="address" autoComplete="street-address" required maxLength={500}/></label>
     <label>Quantité souhaitée *<input name="quantity" type="number" min="1" max="999" step="1" defaultValue="1" required/></label>
    </div>
    <div className="pdp-request-trap" aria-hidden="true"><label>Site web<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <label className="pdp-request-consent"><input name="consent" type="checkbox" required/>J’accepte qu’Aura Volt utilise mes coordonnées pour traiter ma demande et me recontacter.</label>
    {error&&<p role="alert" className="pdp-request-error">{error}</p>}
    <button type="submit" className="pdp-primary" disabled={busy}>{busy?'Envoi en cours…':'Envoyer ma demande'}</button>
   </form>}
  </div>}
 </>;
}
