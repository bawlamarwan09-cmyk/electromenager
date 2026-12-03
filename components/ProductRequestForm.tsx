'use client';
import {useEffect,useRef,useState, type FormEvent} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';

export default function ProductRequestForm({slug,name,unavailable}:{slug:string;name:string;unavailable:boolean}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState('');
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const before=document.body.style.overflow;document.body.style.overflow='hidden';const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);if(event.key==='Tab'){const controls=Array.from(document.querySelectorAll<HTMLElement>('.pdp-request-modal button, .pdp-request-modal input'));const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}};document.addEventListener('keydown',onKey);return()=>{document.body.style.overflow=before;document.removeEventListener('keydown',onKey);trigger.current?.focus()}},[open]);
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
  <button ref={trigger} type="button" className="pdp-secondary" aria-haspopup="dialog" onClick={()=>{setOpen(true);setError('')}}>{unavailable?'Me renseigner sur ce modèle':'Demander ce produit'}</button>
  {open&&createPortal(<div className="pdp-request-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}><section className="pdp-request-modal" role="dialog" aria-modal="true" aria-labelledby="product-request-title"><button autoFocus type="button" className="pdp-request-close" aria-label="Fermer le formulaire" onClick={()=>setOpen(false)}><X size={21}/></button><div id="product-request-form" className="pdp-request-panel">
   {receipt?<div role="status" className="pdp-request-success"><strong id="product-request-title">Votre demande a été enregistrée.</strong><p>Référence : {receipt}. Nous vous recontacterons pour confirmer la disponibilité et la livraison.</p><button type="button" onClick={()=>{setReceipt('');setOpen(false)}}>Fermer</button></div>:
   <form onSubmit={submit}>
    <span className="eyebrow">VOTRE DEMANDE</span><h2 id="product-request-title">Demander ce produit</h2><p className="pdp-request-product">{name}</p><p>Complétez vos coordonnées. Aucun paiement en ligne.</p>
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
  </div></section></div>,document.body)}
 </>;
}
