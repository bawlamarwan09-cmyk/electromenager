'use client';
import {useState,useEffect} from 'react';
import {ArrowRight,CheckCircle2} from 'lucide-react';
const needs=['Chambres : mini-réfrigérateurs, TV','Kitchenettes : froid, cuisson, café','Confort : climatisation, chauffe-eau','Entretien : aspirateurs, lavage'];
const types=['Hôtel','Riad / maison d’hôtes','Appart-hôtel / résidence touristique','Autre hébergement'];
const budgets=['À définir','Moins de 50 000 DH','50 000 – 100 000 DH','100 000 – 200 000 DH','Plus de 200 000 DH'];
export default function HotelProjectForm({live}:{live:boolean}){
 const [busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState(''),[packs,setPacks]=useState<string[]>([]);
 useEffect(()=>{function choose(e:Event){const p=(e as CustomEvent<string>).detail;if(needs.includes(p)){setSent(false);setPacks(old=>old.includes(p)?old:[...old,p])}}window.addEventListener('aura-hotel-need',choose);return()=>window.removeEventListener('aura-hotel-need',choose)},[]);
 async function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();if(busy||!live)return;const form=e.currentTarget;const fields=Object.fromEntries(new FormData(form));setBusy(true);setError('');
 try{const res=await fetch('/api/b2b/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,segment:'hotel',packs,consent:fields.consent==='on'})});
 if(!res.ok)throw Error(res.status===429?'Trop de demandes. Réessayez plus tard.':res.status===400?'Vérifiez les informations de votre établissement.':'Envoi impossible. Réessayez plus tard.');
 form.reset();setPacks([]);setSent(true);
 try{if(localStorage.getItem('av-audience-consent')==='yes'){const w=window as Window & {gtag?:(...args:unknown[])=>void};w.gtag?.('event','generate_lead',{lead_type:'hotel_quote'})}}catch{}
 }catch(e){setError(e instanceof Error?e.message:'Envoi impossible.')}finally{setBusy(false)}
 }
 return <div className="rv-form">{sent?<div role="status" className="rv-success"><CheckCircle2 size={42}/><h3>Votre demande est enregistrée.</h3><p>Notre équipe pourra vous recontacter pour préciser votre devis hôtelier.</p><button className="rv-outline" onClick={()=>setSent(false)}>Nouvelle demande</button></div>:<form onSubmit={submit}>
 <h3>Demander un devis hôtelier</h3><p>Les champs marqués * sont obligatoires.</p>{!live&&<p role="status">Aperçu : l’envoi est désactivé dans cette version.</p>}
 <div className="rv-fields"><label>Nom et prénom *<input id="hotel-contact" name="name" required maxLength={100} autoComplete="name"/></label><label>Nom de l’établissement *<input name="company" required maxLength={150} autoComplete="organization"/></label><label>Ville *<input name="city" required maxLength={100}/></label><label>Téléphone / WhatsApp *<input name="phone" type="tel" required minLength={8} maxLength={22} autoComplete="tel"/></label><label>Type d’établissement *<select name="projectType" required defaultValue=""><option value="" disabled>Sélectionner</option>{types.map(t=><option key={t}>{t}</option>)}</select></label><label>Nombre de chambres / unités *<input name="units" type="number" min={1} max={100000} step={1} required placeholder="Ex. 20"/></label></div>
 <label>Email (facultatif)<input name="email" type="email" maxLength={150} autoComplete="email"/></label>
 <label>Nature du projet *<select name="projectStage" required defaultValue=""><option value="" disabled>Sélectionner</option>{['Ouverture','Rénovation','Renouvellement des équipements'].map(t=><option key={t}>{t}</option>)}</select></label>
 <fieldset className="pd-form-packs"><legend>Équipements souhaités</legend>{needs.map(p=><label key={p}><input type="checkbox" checked={packs.includes(p)} onChange={e=>setPacks(old=>e.target.checked?[...old,p]:old.filter(x=>x!==p))}/><span>{p}</span></label>)}</fieldset>
 <div className="rv-fields"><label>Budget total estimé<select name="budget" defaultValue="À définir">{budgets.map(b=><option key={b}>{b}</option>)}</select></label><label>Échéance (facultatif)<input name="deadline" maxLength={100} placeholder="Date souhaitée"/></label></div>
 <label>Précisions sur vos besoins<textarea name="message" rows={4} maxLength={1300} placeholder="Quantités par chambre, dimensions, niveau sonore, usage, besoins de pose…"/></label>
 <div className="rv-trap" aria-hidden="true"><label>Site web<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
 <label className="rv-consent"><input name="consent" type="checkbox" required/><span>J’accepte qu’Aura Volt utilise mes coordonnées pour traiter ma demande et me recontacter. *</span></label>
 {error&&<p role="alert" className="rv-error">{error}</p>}<button type="submit" className="rv-primary" disabled={busy||!live}>{busy?'Envoi…':'Recevoir mon devis hôtelier'} <ArrowRight size={18}/></button>
 </form>}</div>
}
