import type {Express,Request,Response,NextFunction} from 'express';
import type {PrismaClient} from '@prisma/client';
import {randomUUID} from 'node:crypto';
const budgets=new Set(['50 000 – 100 000 DH','100 000 – 200 000 DH','Plus de 200 000 DH']);
const projectBudgets=new Set([...budgets,'À définir','Moins de 50 000 DH']);
const segments=new Set(['revendeur','promoteur','hotel']);
const projectTypes=new Set(['Résidence / appartements','Villas','Programme mixte','Autre projet immobilier']);
const installations=new Set(['Oui','Non','À définir']);
const projectPacks=new Set(['Cuisine encastrable : four, plaque, hotte','Logement équipé : cuisine, froid, lavage','Confort : chauffe-eau, climatisation, TV']);
const hotelTypes=new Set(['Hôtel','Riad / maison d’hôtes','Appart-hôtel / résidence touristique','Autre hébergement']);
const hotelStages=new Set(['Ouverture','Rénovation','Renouvellement des équipements']);
const hotelPacks=new Set(['Chambres : mini-réfrigérateurs, TV','Kitchenettes : froid, cuisson, café','Confort : climatisation, chauffe-eau','Entretien : aspirateurs, lavage']);
const statuses=new Set(['new','contacted','quoted','won','closed']);
const field=(value:unknown,max:number)=>typeof value==='string'&&value.trim().length<=max?value.trim():null;
export function registerB2b(app:Express,db:PrismaClient,admin:(req:Request,res:Response,next:NextFunction)=>void|Promise<void>){
 const wrap=(fn:(req:Request,res:Response)=>Promise<void>)=>(req:Request,res:Response,next:NextFunction)=>{fn(req,res).catch(next)};
 const attempts=new Map<string,{count:number;until:number}>();
 app.post('/b2b/leads',wrap(async(req,res)=>{
  const origin=req.header('origin');
  if(origin&&origin!==(process.env.STOREFRONT_ORIGIN||'http://localhost:3000')){res.status(403).json({error:'Invalid origin'});return}
  const b=req.body||{},name=field(b.name,100),company=field(b.company,150),city=field(b.city,100),phone=field(b.phone,22),email=field(b.email??'',150),budget=field(b.budget,60),message=field(b.message??'',2000),segment=b.segment??'revendeur';
  let details=message;
  if(segment==='promoteur'){
   const units=Number(b.units),type=field(b.projectType,100),installation=field(b.installation,30),deadline=field(b.deadline??'',100),packs=b.packs;
   if(!Number.isInteger(units)||units<1||units>100000||!type||!projectTypes.has(type)||!installation||!installations.has(installation)||deadline===null||!Array.isArray(packs)||packs.length>3||packs.some(p=>typeof p!=='string'||!projectPacks.has(p))||message===null||message.length>1300){res.status(400).json({error:'Invalid project'});return}
   details=['Type de projet : '+type,'Nombre de logements : '+units,'Équipements : '+(packs.join(' ; ')||'À définir'),'Installation : '+installation,'Échéance : '+(deadline||'À définir'),message||''].join('\n');
  }
  if(segment==='hotel'){
   const units=Number(b.units),type=field(b.projectType,100),stage=field(b.projectStage,100),deadline=field(b.deadline??'',100),packs=b.packs;
   if(!Number.isInteger(units)||units<1||units>100000||!type||!hotelTypes.has(type)||!stage||!hotelStages.has(stage)||deadline===null||!Array.isArray(packs)||packs.length>4||packs.some(p=>typeof p!=='string'||!hotelPacks.has(p))||message===null||message.length>1300){res.status(400).json({error:'Invalid hotel project'});return}
   details=['Type d’établissement : '+type,'Nombre de chambres / unités : '+units,'Projet : '+stage,'Équipements : '+(packs.join(' ; ')||'À définir'),'Échéance : '+(deadline||'À définir'),message||''].join('\n');
  }
  if(b.website||b.consent!==true||!name||!company||!city||!phone||!/^\+?[0-9 ()-]{8,22}$/.test(phone)||phone.replace(/\D/g,'').length<8||email===null||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!segments.has(segment)||!budget||!(segment==='revendeur'?budgets:projectBudgets).has(budget)||!details||details.length>2000){res.status(400).json({error:'Invalid request'});return}
  const now=Date.now();for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);
  const key=phone.replace(/\D/g,'');const entry=attempts.get(key);
  if(entry&&entry.count>=3||attempts.size>=10000){res.status(429).json({error:'Too many requests'});return}
  // A global cap also limits floods through rotating phone numbers behind the reverse proxy.
  const global=attempts.get('__global');if(global&&global.count>=120){res.status(429).json({error:'Too many requests'});return}
  attempts.set(key,{count:(entry?.count||0)+1,until:entry?.until||now+15*60_000});attempts.set('__global',{count:(global?.count||0)+1,until:global?.until||now+60_000});
  await db.$executeRaw`INSERT INTO b2b_lead (id,name,company,city,phone,email,budget,message,segment) VALUES (${randomUUID()},${name},${company},${city},${phone},${email||null},${budget},${details},${segment})`;
  res.status(201).json({ok:true});
 }));
 app.get('/admin/b2b/leads',admin,wrap(async(req,res)=>{
  const page=Math.max(1,Math.min(100000,Number.parseInt(String(req.query.page||'1'),10)||1)),status=typeof req.query.status==='string'?req.query.status:'',segment=typeof req.query.segment==='string'?req.query.segment:'';
  if((status&&!statuses.has(status))||(segment&&!segments.has(segment))){res.status(400).json({error:'Invalid status'});return}
  const rows=await db.$queryRaw`SELECT id,name,company,city,phone,email,budget,message,status,segment,created_at AS "createdAt" FROM b2b_lead WHERE (${status}='' OR status=${status}) AND (${segment}='' OR segment=${segment}) ORDER BY created_at DESC,id DESC LIMIT 51 OFFSET ${(page-1)*50}`;
  const list=rows as unknown[];res.set('Cache-Control','no-store').json({rows:list.slice(0,50),hasMore:list.length>50});
 }));
 app.patch('/admin/b2b/leads/:id',admin,wrap(async(req,res)=>{
  const status=req.body?.status;if(typeof status!=='string'||!statuses.has(status)){res.status(400).json({error:'Invalid status'});return}
  const n=await db.$executeRaw`UPDATE b2b_lead SET status=${status},updated_at=now() WHERE id=${req.params.id}`;
  if(n===0){res.status(404).json({error:'Not found'});return}res.json({ok:true});
 }));
 app.delete('/admin/b2b/leads/:id',admin,wrap(async(req,res)=>{
  await db.$executeRaw`DELETE FROM b2b_lead WHERE id=${req.params.id}`;res.status(204).end();
 }));
}
