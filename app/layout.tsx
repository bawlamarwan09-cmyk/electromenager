import Analytics from '@/components/Analytics';
import {siteUrl,indexable} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import {connection} from 'next/server';
import {getStorefront} from '@/lib/storefront-server';
import {CatalogueProvider} from '@/components/CatalogueProvider';
import type { Metadata } from 'next';
import './globals.css';
import './cart.css';
import './quote-page.css';
import './footer-refresh.css';
import './mobile.css';
import { Header, Footer, QuoteProvider } from '@/components/Shell';
export const metadata: Metadata = { title: {default:'Aura Volt — Électroménager à prix compétitifs au Maroc',template:'%s | Aura Volt'},description:'Aura Volt : électroménager à prix compétitifs, vente en gros et au détail au Maroc. Des offres pour particuliers et professionnels.',metadataBase:new URL(siteUrl),robots:{index:indexable,follow:true},verification:{google:process.env.GOOGLE_SITE_VERIFICATION||undefined}};
export default async function RootLayout({children}:{children:React.ReactNode}) {if(process.env.LIVE_CATALOGUE==='1')await connection();const data=process.env.LIVE_CATALOGUE==='1'?getStorefront():undefined;return <html lang="fr"><body>{indexable&&<Analytics id={process.env.NEXT_PUBLIC_GTM_ID||'GTM-MV5W4FMG'}/>}<JsonLd data={{'@context':'https://schema.org','@type':'Organization',name:'Aura Volt',url:siteUrl,foundingDate:'1970'}}/><CatalogueProvider initial={data} live={process.env.LIVE_CATALOGUE==='1'}><QuoteProvider><a className="skip" href="#contenu">Aller au contenu</a><Header/><main id="contenu">{children}</main><Footer/></QuoteProvider></CatalogueProvider></body></html>}
