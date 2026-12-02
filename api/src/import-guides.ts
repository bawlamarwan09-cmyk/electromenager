import {PrismaClient} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {refreshSnapshot} from './snapshot.js';
type Guide={slug:string;title:string;category:string;intro:string;image:string;sections:[string,string][]};
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');
const guides:Guide[]=JSON.parse(readFileSync(resolve(import.meta.dirname,'../../database/imports/advice-guides-2026-12-02.json'),'utf8'));
const db=new PrismaClient();
try{
 await db.$transaction(async tx=>{
  for(const a of guides){
   const common={title:a.title,topic:a.category,introduction:a.intro,imageKey:a.image};
   const row=await tx.article.upsert({where:{slug:a.slug},update:common,create:{id:'GUIDE-'+a.slug,slug:a.slug,...common,status:'published'}});
   await tx.articleSection.deleteMany({where:{articleId:row.id}});
   await tx.articleSection.createMany({data:a.sections.map(([heading,body],position)=>({articleId:row.id,position,heading,body}))});
  }
 },{timeout:60000});
 await refreshSnapshot(db);
 console.log('Updated '+guides.length+' named guides only; product data untouched.');
}finally{await db.$disconnect()}
