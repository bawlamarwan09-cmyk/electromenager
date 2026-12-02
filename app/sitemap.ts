import {connection} from 'next/server';
import {sitemapEntries} from '@/lib/sitemap-entries';
export default async function sitemap(){
 if(process.env.LIVE_CATALOGUE==='1')await connection();
 return sitemapEntries();
}
