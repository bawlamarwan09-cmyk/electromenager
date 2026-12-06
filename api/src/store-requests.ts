import {publicProductSlug,legacyProductSlug} from './tv-slugs.js';
import type {Express,Request,Response,NextFunction} from 'express';
import type {PrismaClient} from '@prisma/client';
import {Prisma} from '@prisma/client';
import {randomUUID} from 'node:crypto';

const requestTypes=new Set(['quote','order']);
const customerTypes=new Set(['particulier','revendeur','promoteur','hotel']);
const statuses=new Set(['new','contacted','quoted','confirmed','preparing','shipped','completed','cancelled']);
const field=(value:unknown,max:number)=>typeof value==='string'&&value.trim().length<=max?value.trim():null;
type ItemInput={slug:unknown;quantity:unknown};
type ProductRow={id:string;slug:string;sku:string;name:string;price_centimes:number|null;stock_active:number;stock_quantity:number};
type RequestRow={id:string;request_type:string;customer_type:string;name:string;company:string|null;city:string;phone:string;email:string|null;delivery_address:string|null;message:string;items:unknown;estimated_total_centimes:number|null;status:string;created_at:Date};

export function registerStoreRequests(app:Express,db:PrismaClient,admin:(req:Request,res:Response,next:NextFunction)=>void|Promise<void>){
 const wrap=(fn:(req:Request,res:Response)=>Promise<void>)=>(req:Request,res:Response,next:NextFunction)=>{fn(req,res).catch(next)};
 const attempts=new Map<string,{count:number;until:number}>();
 app.post('/store-requests',wrap(async(req,res)=>{
  const origin=req.header('origin');
  if(origin&&origin!==(process.env.STOREFRONT_ORIGIN||'http://localhost:3000')){res.status(403).json({error:'Invalid origin'});return}
  const b=req.body||{},type=field(b.type,10),customerType=field(b.customerType,30),name=field(b.name,100),company=field(b.company??'',150),city=field(b.city,100),deliveryAddress=field(b.deliveryAddress??'',500),phone=field(b.phone,22),email=field(b.email??'',150),message=field(b.message??'',4000),consent=b.consent===true,rawItems=b.items;
  if(b.website||!consent||!type||!requestTypes.has(type)||!customerType||!customerTypes.has(customerType)||!name||!city||!phone||!/^[+0-9 ()-]{8,22}$/.test(phone)||phone.replace(/\D/g,'').length<8||email===null||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||company===null||customerType!=='particulier'&&!company||deliveryAddress===null||type==='order'&&!deliveryAddress||message===null||!Array.isArray(rawItems)||rawItems.length>30){res.status(400).json({error:'Veuillez vérifier les informations de votre demande.'});return}
  const items:ItemInput[]=rawItems;
  if(items.some(item=>!item||typeof item.slug!=='string'||item.slug.length>180||!Number.isSafeInteger(item.quantity)||Number(item.quantity)<1||Number(item.quantity)>999)||new Set(items.map(item=>publicProductSlug(String(item.slug)))).size!==items.length){res.status(400).json({error:'La sélection de produits est invalide.'});return}
  if(type==='order'&&!items.length){res.status(400).json({error:'Ajoutez au moins un produit au panier avant de commander.'});return}
  if(!items.length&&!message.trim()){res.status(400).json({error:'Ajoutez un produit ou précisez votre besoin.'});return}
  const now=Date.now();
  for(const [key,value] of attempts)if(value.until<=now)attempts.delete(key);
  const phoneKey=phone.replace(/\D/g,''),entry=attempts.get(phoneKey),global=attempts.get('__global');
  if(entry&&entry.count>=3||attempts.size>=10000||global&&global.count>=120){res.status(429).json({error:'Trop de demandes. Réessayez plus tard.'});return}
  attempts.set(phoneKey,{count:(entry?.count||0)+1,until:entry?.until||now+15*60_000});
  attempts.set('__global',{count:(global?.count||0)+1,until:global?.until||now+60_000});
  const slugs=items.map(item=>publicProductSlug(String(item.slug)));
  const candidates=[...new Set(slugs.flatMap(slug=>[slug,legacyProductSlug(slug)]))];
  const products=slugs.length?await db.$queryRaw<ProductRow[]>`SELECT id,slug,sku,name,price_centimes,stock_active,stock_quantity FROM product WHERE slug IN (${Prisma.join(candidates)}) AND status='published'`: [];
  if(products.length!==slugs.length){res.status(400).json({error:'Un ou plusieurs produits ne sont plus disponibles.'});return}
  const bySlug=new Map(products.map(product=>[publicProductSlug(product.slug),product]));
  let total=0,allPricesKnown=true;
  const snapshot=items.map(item=>{
   const product=bySlug.get(publicProductSlug(String(item.slug)))!,quantity=Number(item.quantity);
   if(product.price_centimes===null)allPricesKnown=false;else total+=product.price_centimes*quantity;
   return {productId:product.id,slug:product.slug,sku:product.sku,name:product.name,quantity,unitPriceCentimes:product.price_centimes,stockTracked:product.stock_active===1,stockQuantity:product.stock_active===1?product.stock_quantity:null};
  });
  if(!Number.isSafeInteger(total)||total>2147483647)allPricesKnown=false;
  const id=randomUUID();
  await db.$executeRaw`INSERT INTO store_request (id,request_type,customer_type,name,company,city,delivery_address,phone,email,message,items,estimated_total_centimes)
    VALUES (${id},${type},${customerType},${name},${company||null},${city},${deliveryAddress||null},${phone},${email||null},${message},${JSON.stringify(snapshot)}::jsonb,${allPricesKnown?total:null})`;
  res.status(201).json({ok:true,id,reference:id.slice(0,8).toUpperCase()});
 }));
 app.get('/admin/store-requests',admin,wrap(async(req,res)=>{
  const status=typeof req.query.status==='string'&&statuses.has(req.query.status)?req.query.status:'';
  const type=typeof req.query.type==='string'&&requestTypes.has(req.query.type)?req.query.type:'';
  const page=Math.max(1,Math.min(10000,Number.parseInt(String(req.query.page||'1'),10)||1)),limit=20,offset=(page-1)*limit;
  const [rows,totalRows]=await Promise.all([
   db.$queryRaw<RequestRow[]>`SELECT id,request_type,customer_type,name,company,city,delivery_address,phone,email,message,items,estimated_total_centimes,status,created_at FROM store_request
    WHERE (${status}='' OR status=${status}) AND (${type}='' OR request_type=${type})
    ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
   db.$queryRaw<Array<{count:bigint}>>`SELECT count(*)::bigint AS count FROM store_request
    WHERE (${status}='' OR status=${status}) AND (${type}='' OR request_type=${type})`
  ]);
  const total=Number(totalRows[0]?.count||0);
  res.json({rows:rows.map(row=>({...row,createdAt:row.created_at,requestType:row.request_type,customerType:row.customer_type,deliveryAddress:row.delivery_address,estimatedTotalCentimes:row.estimated_total_centimes})),total,hasMore:offset+rows.length<total});
 }));
 app.patch('/admin/store-requests/:id',admin,wrap(async(req,res)=>{
  const status=field(req.body?.status,20);
  if(!status||!statuses.has(status)){res.status(400).json({error:'Statut invalide.'});return}
  const updated=await db.$executeRaw`UPDATE store_request SET status=${status},updated_at=now() WHERE id=${req.params.id}`;
  if(!updated){res.status(404).json({error:'Demande introuvable.'});return}
  res.json({ok:true});
 }));
 app.delete('/admin/store-requests/:id',admin,wrap(async(req,res)=>{
  const deleted=await db.$executeRaw`DELETE FROM store_request WHERE id=${req.params.id}`;
  if(!deleted){res.status(404).json({error:'Demande introuvable.'});return}
  res.status(204).end();
 }));
}
