import {publicProductSlug} from './tv-slugs.js';
import {PrismaClient} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {randomUUID} from 'node:crypto';
import {refreshSnapshot} from './snapshot.js';
const db=new PrismaClient();
const data=JSON.parse(gunzipSync(readFileSync(resolve(import.meta.dirname,'../../database/storefront.seed.json.gz'))).toString('utf8'));
try {
  for(const [slug,name] of Object.entries(data.universes) as [string,string][])await db.universe.upsert({where:{slug},update:{name},create:{id:slug,slug,name}});
  for(const [slug,name] of Object.entries(data.brands) as [string,string][])await db.brand.upsert({where:{slug},update:{name},create:{id:slug,slug,name}});
  for(const c of data.families)await db.category.upsert({where:{slug:c.slug},update:{name:c.name,advice:c.advice||'',guideSlug:c.guide||null},create:{id:c.slug,slug:c.slug,name:c.name,universeId:c.univers,advice:c.advice||'',guideSlug:c.guide||null}});
  for(const p of data.products){
    const id=`CAT-${p.slug}`;
    const slug=publicProductSlug(p.slug);
    const common={name:p.name,description:p.description||'',brandId:p.brand,categoryId:p.family,imageKey:p.image||null,priceCentimes:(p.originalPrice??p.price)==null?null:Math.round((p.originalPrice??p.price)*100),status:'published'};
    await db.product.upsert({where:{slug},update:common,create:{id,slug,sku:p.slug,...common}});
    const current=await db.product.findUniqueOrThrow({where:{slug}});
    await db.productSpecification.deleteMany({where:{productId:current.id}});
    for(const [i,[label,value]] of Object.entries(p.specs||{}).entries())await db.productSpecification.create({data:{productId:current.id,label,value:String(value),displayOrder:i}});
    await db.productImage.deleteMany({where:{productId:current.id}});
    for(const [i,photo] of (p.images||[]).entries())await db.productImage.create({data:{id:randomUUID(),productId:current.id,imageUrl:photo.url,altText:photo.alt||p.name,displayOrder:i}});
  }
  for(const a of data.articles){
    const id=`GUIDE-${a.slug}`;
    await db.article.upsert({where:{slug:a.slug},update:{title:a.title,topic:a.category,introduction:a.intro||'',imageKey:a.image||null},create:{id,slug:a.slug,title:a.title,topic:a.category,introduction:a.intro||'',imageKey:a.image||null,status:'published'}});
    const article=await db.article.findUniqueOrThrow({where:{slug:a.slug}});
    await db.articleSection.deleteMany({where:{articleId:article.id}});
    for(const [position,[heading,body]] of a.sections.entries())await db.articleSection.create({data:{articleId:article.id,position,heading,body}});
  }
  await refreshSnapshot(db);
  console.log(`Imported ${data.products.length} products`);
}finally{await db.$disconnect()}
