import {PrismaClient} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {refreshSnapshot} from './snapshot.js';
type Correction={slug:string;brand:string;name:string;description:string;specs:Record<string,string>;source:string};
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');
const rows:Correction[]=JSON.parse(readFileSync(resolve(import.meta.dirname,'../../database/imports/fridge-brands-2026-12-02.json'),'utf8'));
const db=new PrismaClient();
try{
 await db.$transaction(async tx=>{
  for(const a of rows){
   const p=await tx.product.findUniqueOrThrow({where:{slug:a.slug},include:{brand:true,category:true,specifications:true}});
   if(p.category.slug!=='refrigerateurs'||!['marque-a-confirmer',a.brand].includes(p.brand.slug))throw Error('Unexpected existing classification: '+a.slug);
   if(p.name!=='Réfrigérateur'&&p.name!==a.name)throw Error('Existing name changed; review manually: '+a.slug);
   for(const spec of p.specifications){if(a.specs[spec.label]!==undefined&&a.specs[spec.label]!==spec.value)throw Error('Existing specification conflicts: '+a.slug+' '+spec.label)}
   const brand=await tx.brand.findUniqueOrThrow({where:{slug:a.brand}});
   await tx.product.update({where:{id:p.id},data:{brandId:brand.id,name:a.name,description:a.description}});
   let position=Math.max(-1,...p.specifications.map(s=>s.displayOrder))+1;
   for(const [label,value] of Object.entries(a.specs))if(!p.specifications.some(s=>s.label===label))await tx.productSpecification.create({data:{productId:p.id,label,value,displayOrder:position++}});
   await tx.productImage.updateMany({where:{productId:p.id,altText:{startsWith:'Réfrigérateur · lot '}},data:{altText:a.name}});
  }
 },{timeout:60000});
 await refreshSnapshot(db);
 console.log('Corrected '+rows.length+' refrigerator brands; prices, stock, slugs and images preserved.');
}finally{await db.$disconnect()}
