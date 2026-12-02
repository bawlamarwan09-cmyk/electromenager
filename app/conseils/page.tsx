import {staticMeta} from '@/lib/seo';
import Link from 'next/link';
import {articles} from '@/lib/advice';
import AdviceDirectory from '@/components/AdviceDirectory';
import '@/components/advice-guides.css';
export const metadata=staticMeta('/conseils/');
export default function Page(){
 const guides=articles.map(a=>({...a,sections:a.sections.map(s=>[...s])}));
 return <div className="av-guides"><section className="av-guides-hero"><div className="container"><div className="av-guides-kicker">GUIDES D’ACHAT · AURA VOLT</div><h1>Vos questions sur l’électroménager. Nos réponses.</h1><p>Prix au Maroc, capacité, consommation, comparatifs et équipement professionnel : des réponses concrètes pour acheter selon vos besoins et votre budget.</p><div className="av-guides-facts"><span>{guides.length} guides</span><span>{guides.reduce((n,a)=>n+a.sections.length,0)} questions &amp; réponses</span><span>Particuliers et professionnels</span></div></div></section><section className="container av-guides-body"><AdviceDirectory guides={guides}/><div className="av-guides-footer"><h2>Vous avez trouvé le type d’appareil qui vous convient ?</h2><Link href="/produits/" className="av-guide-cta">Voir le catalogue Aura Volt</Link></div></section></div>
}
