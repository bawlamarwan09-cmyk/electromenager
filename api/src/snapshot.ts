import {legacyProductSlug} from './tv-slugs.js';
import {PrismaClient} from '@prisma/client';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';

const seed=JSON.parse(gunzipSync(readFileSync(resolve(import.meta.dirname,'../../database/storefront.seed.json.gz'))).toString('utf8'));
const originalBySlug=new Map<string,typeof seed.products[number]>(seed.products.map((p:typeof seed.products[number])=>[p.slug,p]));
export async function storefront(db:PrismaClient){
  const [universes,categories,brands,rows,articleRows]=await Promise.all([
    db.universe.findMany({orderBy:{slug:'asc'}}),db.category.findMany({include:{universe:true},orderBy:{slug:'asc'}}),db.brand.findMany({orderBy:{slug:'asc'}}),
    db.product.findMany({where:{status:'published'},include:{brand:true,category:true,images:{orderBy:[{displayOrder:'asc'},{id:'asc'}]},specifications:{orderBy:[{displayOrder:'asc'},{label:'asc'}]}},orderBy:[{name:'asc'},{slug:'asc'}]}),
    db.article.findMany({where:{status:'published'},include:{sections:{orderBy:{position:'asc'}}},orderBy:[{title:'asc'},{slug:'asc'}]})
  ]);
  const offers=await db.$queryRaw<Array<{product_id:string,availability:string,percent_off:number,final_price_centimes:number|null,price_centimes:number|null}>>`SELECT * FROM catalogue_offer`;
  const offerById=new Map(offers.map(o=>[o.product_id,o]));
  const products=rows.map(p=>{
    const offer=offerById.get(p.id);
    return {slug:p.slug,name:p.name,category:p.category.name,family:p.category.slug,brand:p.brand.slug,image:p.imageKey?.startsWith('/images/catalogue-real/')?'':p.imageKey||'',description:p.description,
      availability:offer?.availability||'unconfirmed',sources:originalBySlug.get(legacyProductSlug(p.slug))?.sources||[],images:p.images.filter(i=>!i.imageUrl.startsWith('/images/catalogue-real/')).map(i=>({url:i.imageUrl,alt:i.altText})),isDemo:false,
      specs:Object.fromEntries(p.specifications.map(s=>[s.label,s.value])),price:offer?.final_price_centimes==null?null:offer.final_price_centimes/100,
      originalPrice:offer?.price_centimes==null?null:offer.price_centimes/100,discount:offer?.percent_off||0};
  });
  return {families:categories.map(c=>({slug:c.slug,name:c.name,univers:c.universe.slug,advice:c.advice,guide:c.guideSlug})),
    universes:Object.fromEntries(universes.map(u=>[u.slug,u.name])),brands:Object.fromEntries(brands.map(b=>[b.slug,b.name])),products,
    articles:articleRows.map(a=>({slug:a.slug,title:a.title,category:a.topic,intro:a.introduction,image:a.imageKey||'washer',sections:a.sections.map(s=>[s.heading,s.body])}))};
}
export async function refreshSnapshot(db:PrismaClient){
  const path=resolve(process.env.STOREFRONT_PATH||resolve(import.meta.dirname,'../../lib/storefront.generated.json'));
  const tmp=`${path}.${process.pid}.tmp`;
  writeFileSync(tmp,JSON.stringify(await storefront(db)));
  renameSync(tmp,path);
}
