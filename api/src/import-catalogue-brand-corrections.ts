import {PrismaClient} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {refreshSnapshot} from './snapshot.js';
type C={slug:string;brand:string;brandName:string;family:string;name:string;description:string;specs:Record<string,string>;before:{brand:string;family:string;name:string;specs:Record<string,string>}};
const rows:C[]=JSON.parse(readFileSync(resolve(import.meta.dirname,'../../database/imports/catalogue-brand-corrections-2026-12-02.json'),'utf8'));
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');
const db=new PrismaClient();
try{
 await db.$transaction(async tx=>{
  for(const c of rows){
   const p=await tx.product.findUniqueOrThrow({where:{slug:c.slug},include:{brand:true,category:true,specifications:true}});
   if(![c.before.brand,c.brand].includes(p.brand.slug)||![c.before.family,c.family].includes(p.category.slug)||![c.before.name,c.name].includes(p.name))throw Error('Catalogue changed; review manually: '+c.slug);
   const brand=await tx.brand.upsert({where:{slug:c.brand},update:{},create:{id:c.brand,slug:c.brand,name:c.brandName}});
   const category=await tx.category.findUniqueOrThrow({where:{slug:c.family}});
   for(const s of p.specifications)if(s.label in c.before.specs||s.label in c.specs){if(s.value!==c.before.specs[s.label]&&s.value!==c.specs[s.label])throw Error('Conflicting specification: '+c.slug+' '+s.label)}
   await tx.product.update({where:{id:p.id},data:{brandId:brand.id,categoryId:category.id,name:c.name,description:c.description}});
   let pos=Math.max(-1,...p.specifications.map(s=>s.displayOrder))+1;
   for(const label of Object.keys(c.before.specs))if(!(label in c.specs))await tx.productSpecification.deleteMany({where:{productId:p.id,label,value:c.before.specs[label]}});
   for(const [label,value] of Object.entries(c.specs))await tx.productSpecification.upsert({where:{productId_label:{productId:p.id,label}},update:{value},create:{productId:p.id,label,value,displayOrder:pos++}});
   await tx.productImage.updateMany({where:{productId:p.id},data:{altText:c.name}});
  }
 },{timeout:60000});
 await refreshSnapshot(db);
 console.log('Updated '+rows.length+' product classifications; preserved prices, stock, status, IDs and image URLs.');
}finally{await db.$disconnect()}
