import type {MetadataRoute} from 'next';
import {indexable,absolute} from '@/lib/seo';
export const dynamic='force-static';
export default function robots():MetadataRoute.Robots{const privatePaths=['/dashboard/','/dashbord/','/catalogue-live.json','/api/'];return {rules:indexable?[{userAgent:'*',allow:'/',disallow:privatePaths},{userAgent:'OpenSEO-Audit',allow:'/',disallow:[...privatePaths,'/demande-de-devis/?*','/demande-de-devis?*']}]:[{userAgent:'*',disallow:'/'}],sitemap:absolute('/sitemap.xml')}}
