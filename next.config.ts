import tvRedirects from './lib/tv-slugs.json';
import catalogueRedirects from './lib/catalogue-slugs.json';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function config(phase: string): NextConfig {
  const development = phase === PHASE_DEVELOPMENT_SERVER;
  const live=process.env.LIVE_CATALOGUE==='1';
  const apiOrigin=process.env.API_ORIGIN||'http://127.0.0.1:8100';
  return {
    output: development || live ? undefined : 'export',
    turbopack: { root: process.cwd() },
    images: {
      unoptimized: !(development || live),
      minimumCacheTTL: 86400,
      remotePatterns: [
        {protocol:'https',hostname:'www.venezia.ma',pathname:'/images/**'},
        {protocol:'https',hostname:'images.digitronics.ma',pathname:'/brands/**'},
        {protocol:'https',hostname:'bonomi.ma',pathname:'/wp-content/**'},
        {protocol:'https',hostname:'cdn.simpleicons.org',pathname:'/bosch/**'},
      ],
    },
    trailingSlash: true,
    outputFileTracingIncludes: {
      '/*': ['./lib/storefront.generated.json'],
    },
    ...( (development || live) && {
      async redirects(){return [{source:'/fr/',destination:'/',permanent:true},...Object.entries({...tvRedirects,...catalogueRedirects}).map(([from,to])=>({source:'/produits/'+from+'/',destination:'/produits/'+to+'/',permanent:true}))]},
      async rewrites(){return {beforeFiles:[{source:'/api/:path*',destination:`${apiOrigin}/:path*`},...(live?[{source:'/catalogue-live.json',destination:`${apiOrigin}/storefront`},{source:'/images/catalogue-uploads/:path*',destination:`${apiOrigin}/catalogue-uploads/:path*`}]:[])]}},
    }),
  };
}
