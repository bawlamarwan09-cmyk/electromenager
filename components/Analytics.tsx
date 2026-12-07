'use client';
import Script from 'next/script';
import {useState,useEffect} from 'react';
export default function Analytics({id}:{id:string}){
 const [choice,setChoice]=useState<string|null>(null);
 useEffect(()=>{setChoice(localStorage.getItem('av-audience-consent')||'pending')},[]);
 const isTagManager=/^GTM-[A-Z0-9]+$/.test(id);
 const isGoogleAnalytics=/^G-[A-Z0-9]+$/.test(id);
 if(!isTagManager&&!isGoogleAnalytics)return null;
 function choose(value:string){localStorage.setItem('av-audience-consent',value);setChoice(value)}
 const tagManagerBootstrap=`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});(function(w,d,s,l,i){var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!=='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer',${JSON.stringify(id)});`;
 return <>{choice==='yes'&&(isTagManager?<Script id="audience-gtm" strategy="afterInteractive">{tagManagerBootstrap}</Script>:<><Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive"/><Script id="audience-config" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(id)},{allow_google_signals:false,allow_ad_personalization_signals:false});`}</Script></>)}{choice==='pending'&&<aside className="audience-choice" aria-label="Préférences de mesure d’audience"><span>Autorisez-vous la mesure d’audience pour améliorer le site ?</span><button onClick={()=>choose('yes')}>Accepter</button><button onClick={()=>choose('no')}>Refuser</button></aside>}</>;
}
