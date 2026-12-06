import {publicProductSlug} from './tv-slugs.js';
import {registerB2b} from './b2b.js';
import {registerInventory} from './_inventory.js';
import {registerStoreRequests} from './store-requests.js';
import express,{type Request,type Response,type NextFunction} from 'express';
import cors from 'cors';
import {Prisma,PrismaClient} from '@prisma/client';
import {randomBytes,createHash,scryptSync,timingSafeEqual,randomUUID} from 'node:crypto';
import {storefront,refreshSnapshot} from './snapshot.js';
import multer from 'multer';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const uploads=resolve(import.meta.dirname,'../../public/images/catalogue-uploads');

const db=new PrismaClient();
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'1mb'}));
app.use(cors({origin:process.env.STOREFRONT_ORIGIN||'http://localhost:3000',credentials:true}));
app.use('/catalogue-uploads',express.static(uploads,{fallthrough:false}));
const asyncRoute=(fn:(req:Request,res:Response)=>Promise<unknown>)=>(req:Request,res:Response,next:NextFunction)=>{Promise.resolve(fn(req,res)).catch(next)};
const tokenHash=(token:string)=>createHash('sha256').update(token).digest('hex');
const validSlug=(value:unknown):value is string=>typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const text=(value:unknown):value is string=>typeof value==='string'&&value.trim().length>0;
const cents=(value:unknown)=>value===null||Number.isSafeInteger(value)&&Number(value)>=0;
const allowedStatus=new Set(['draft','published','archived']);

app.get('/health',asyncRoute(async(_req,res)=>{await db.$queryRaw`SELECT 1`;res.json({ok:true})}));
app.post('/auth/login',asyncRoute(async(req,res)=>{
  const email=String(req.body?.email||'').trim().toLowerCase();
  const password=req.body?.password;
  if(typeof password!=='string'){res.status(401).json({error:'Invalid credentials'});return}
  const user=await db.admin.findUnique({where:{email}});
  const [algorithm,salt,stored]=user?.passwordHash.split(':')||[];
  const candidate=algorithm==='scrypt'&&salt?scryptSync(password,salt,64):Buffer.alloc(64);
  const expected=stored&&/^[a-f0-9]{128}$/.test(stored)?Buffer.from(stored,'hex'):Buffer.alloc(64);
  if(!user||!user.active||!timingSafeEqual(candidate,expected)){res.status(401).json({error:'Invalid credentials'});return}
  const token=randomBytes(32).toString('hex');
  await db.session.create({data:{tokenHash:tokenHash(token),userId:user.id,expiresAt:BigInt(Date.now()+8*60*60*1000)}});
  res.json({token,expiresIn:28800});
}));
async function admin(req:Request,res:Response,next:NextFunction){
  try {const token=req.header('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if(!token){res.status(401).json({error:'Authentication required'});return}
    const session=await db.session.findUnique({where:{tokenHash:tokenHash(token)},include:{user:true}});
    if(!session||session.expiresAt<=BigInt(Date.now())||!session.user.active){res.status(401).json({error:'Session expired'});return}
    res.locals.adminId=session.userId;next();
  }catch(error){next(error)}
}
registerB2b(app,db,admin);
registerStoreRequests(app,db,admin);
registerInventory(app,db,admin);
app.post('/auth/logout',admin,asyncRoute(async(req,res)=>{const token=req.header('authorization')!.slice(7);await db.session.deleteMany({where:{tokenHash:tokenHash(token)}});res.status(204).end()}));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1}});
app.post('/admin/images/upload',admin,upload.single('photo'),asyncRoute(async(req,res)=>{
  const file=req.file;
  const bytes=file?.buffer;
  const png=bytes?.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpeg=bytes?.subarray(0,3).equals(Buffer.from([255,216,255]));
  const webp=bytes?.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
  const extension=png?'png':jpeg?'jpg':webp?'webp':null;
  if(!extension){res.status(400).json({error:'PNG, JPEG or WebP required'});return}
  await mkdir(uploads,{recursive:true});const filename=`${randomUUID()}.${extension}`;
  await writeFile(resolve(uploads,filename),bytes!,{flag:'wx'});
  res.status(201).json({url:`/images/catalogue-uploads/${filename}`});
}));

app.get('/catalogue',asyncRoute(async(_req,res)=>{
  const [universes,categories,brands,products]=await Promise.all([
    db.universe.findMany({orderBy:{name:'asc'}}),db.category.findMany({orderBy:{name:'asc'},include:{universe:true}}),
    db.brand.findMany({orderBy:{name:'asc'}}),db.product.findMany({where:{status:'published'},include:{brand:true,category:true,images:{orderBy:{displayOrder:'asc'}},specifications:{orderBy:{displayOrder:'asc'}}},orderBy:{name:'asc'}})
  ]);
  res.json({universes,categories,brands,products});
}));
app.get('/storefront',asyncRoute(async(_req,res)=>{res.json(await storefront(db))}));
app.get('/catalogue-sitemap.xml',asyncRoute(async(_req,res)=>{
  const data=await storefront(db);const origin=process.env.STOREFRONT_ORIGIN||'http://localhost:3000';
  const paths=['/','/produits/',...data.families.map(f=>`/${f.slug}/`),...data.products.map(p=>`/produits/${publicProductSlug(p.slug)}/`),...Object.keys(data.brands).map(b=>`/marques/${b}/`)];
  res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>`<url><loc>${origin}${p}</loc></url>`).join('')+'</urlset>');
}));
app.get('/admin/categories',admin,asyncRoute(async(_req,res)=>{res.json(await db.category.findMany({include:{universe:true,_count:{select:{products:true}}},orderBy:{name:'asc'}}))}));
app.post('/admin/categories',admin,asyncRoute(async(req,res)=>{
  const {slug,name,universeId}=req.body||{};
  if(!validSlug(slug)||!text(name)||!text(universeId)){res.status(400).json({error:'Invalid category'});return}
  const result=await db.category.create({data:{id:randomUUID(),slug,name:name.trim(),universeId,advice:String(req.body.advice||'')}});await refreshSnapshot(db);res.status(201).json(result);
}));
app.patch('/admin/categories/:id',admin,asyncRoute(async(req,res)=>{
  const {slug,name,advice,universeId}=req.body||{};
  if(slug!==undefined&&!validSlug(slug)||name!==undefined&&!text(name)){res.status(400).json({error:'Invalid category'});return}
  const result=await db.category.update({where:{id:req.params.id},data:{...(slug!==undefined&&{slug}),...(name!==undefined&&{name}),...(advice!==undefined&&{advice:String(advice)}),...(universeId!==undefined&&{universeId})}});await refreshSnapshot(db);res.json(result);
}));
app.delete('/admin/categories/:id',admin,asyncRoute(async(req,res)=>{await db.category.delete({where:{id:req.params.id}});await refreshSnapshot(db);res.status(204).end()}));
app.get('/admin/brands',admin,asyncRoute(async(_req,res)=>{res.json(await db.brand.findMany({orderBy:{name:'asc'}}))}));
app.post('/admin/brands',admin,asyncRoute(async(req,res)=>{const {slug,name}=req.body||{};if(!validSlug(slug)||!text(name)){res.status(400).json({error:'Invalid brand'});return}const row=await db.brand.create({data:{id:randomUUID(),slug,name}});await refreshSnapshot(db);res.status(201).json(row)}));
app.patch('/admin/brands/:id',admin,asyncRoute(async(req,res)=>{const {slug,name}=req.body||{};if(slug!==undefined&&!validSlug(slug)||name!==undefined&&!text(name)){res.status(400).json({error:'Invalid brand'});return}const row=await db.brand.update({where:{id:req.params.id},data:{...(slug!==undefined&&{slug}),...(name!==undefined&&{name})}});await refreshSnapshot(db);res.json(row)}));
app.delete('/admin/brands/:id',admin,asyncRoute(async(req,res)=>{await db.brand.delete({where:{id:req.params.id}});await refreshSnapshot(db);res.status(204).end()}));
app.get('/admin/products',admin,asyncRoute(async(req,res)=>{const products=await db.product.findMany({where:req.query.categoryId?{categoryId:String(req.query.categoryId)}:{},include:{brand:true,category:true,images:true,specifications:true},orderBy:{name:'asc'}});const [ready]=await db.$queryRaw<Array<{ready:boolean}>>`SELECT to_regclass('inventory_account') IS NOT NULL AS ready`;const accounts=ready.ready?await db.$queryRaw<Array<{product_id:string}>>`SELECT product_id FROM inventory_account`:[];const managed=new Set(accounts.map(a=>a.product_id));res.json(products.map(p=>({...p,inventoryManaged:managed.has(p.id)})))}));
app.post('/admin/products',admin,asyncRoute(async(req,res)=>{
  const {slug,sku,name,description,brandId,categoryId,priceCentimes,status,stockActive,stockQuantity,imageKey}=req.body||{};
  if(!validSlug(slug)||!text(sku)||!text(name)||!text(brandId)||!text(categoryId)||!cents(priceCentimes??null)||status!==undefined&&!allowedStatus.has(status)||stockActive!==undefined&&![0,1].includes(stockActive)||stockQuantity!==undefined&&(!Number.isSafeInteger(stockQuantity)||stockQuantity<0)){res.status(400).json({error:'Invalid product'});return}
  const row=await db.product.create({data:{id:randomUUID(),slug,sku,name,description:String(description||''),brandId,categoryId,priceCentimes:priceCentimes??null,status:status||'draft',stockActive:stockActive||0,stockQuantity:stockQuantity||0,imageKey:imageKey||null}});await refreshSnapshot(db);res.status(201).json(row);
}));
app.patch('/admin/products/:id',admin,asyncRoute(async(req,res)=>{
  const permitted=['slug','sku','name','description','brandId','categoryId','imageKey','priceCentimes','status','stockActive','stockQuantity'] as const;
  const data:Record<string,unknown>={};
  for(const key of permitted)if(Object.hasOwn(req.body||{},key))data[key]=req.body[key];
  if(data.slug!==undefined&&!validSlug(data.slug)||data.status!==undefined&&!allowedStatus.has(String(data.status))||data.priceCentimes!==undefined&&!cents(data.priceCentimes)||data.stockActive!==undefined&&![0,1].includes(Number(data.stockActive))||data.stockQuantity!==undefined&&(!Number.isSafeInteger(data.stockQuantity)||Number(data.stockQuantity)<0)){res.status(400).json({error:'Invalid product update'});return}
  const row=await db.$transaction(async tx=>{await tx.$queryRaw`SELECT id FROM product WHERE id=${req.params.id} FOR UPDATE`;
   if(data.stockQuantity!==undefined||data.stockActive!==undefined){const [ready]=await tx.$queryRaw<Array<{ready:boolean}>>`SELECT to_regclass('inventory_account') IS NOT NULL AS ready`;if(ready.ready){const [account]=await tx.$queryRaw<Array<{quantity:number}>>`SELECT quantity FROM inventory_account WHERE product_id=${req.params.id}`;if(account&&(data.stockQuantity!==undefined&&data.stockQuantity!==account.quantity||data.stockActive===0)){return null}}}
   return tx.product.update({where:{id:req.params.id},data:data as Prisma.ProductUncheckedUpdateInput})});if(!row){res.status(409).json({error:'Utilisez la page Stock pour enregistrer une entrée, une vente ou une sortie de ce produit.'});return}await refreshSnapshot(db);res.json(row);
}));
app.delete('/admin/products/:id',admin,asyncRoute(async(req,res)=>{await db.product.update({where:{id:req.params.id},data:{status:'archived'}});await refreshSnapshot(db);res.status(204).end()}));
app.put('/admin/products/:id/images',admin,asyncRoute(async(req,res)=>{const photos=req.body?.images;if(!Array.isArray(photos)||photos.length>8||photos.some(p=>typeof p.url!=='string'||!p.url.startsWith('/images/')||p.url.includes('..'))){res.status(400).json({error:'Invalid images'});return}await db.$transaction(async tx=>{await tx.productImage.deleteMany({where:{productId:req.params.id}});for(const [i,p] of photos.entries())await tx.productImage.create({data:{id:randomUUID(),productId:req.params.id,imageUrl:p.url,altText:String(p.alt||''),displayOrder:i}})});await refreshSnapshot(db);res.status(204).end()}));
app.put('/admin/products/:id/specifications',admin,asyncRoute(async(req,res)=>{const specs=req.body?.specifications;if(!Array.isArray(specs)||specs.length>30||specs.some(s=>!text(s.label)||!text(s.value))){res.status(400).json({error:'Invalid specifications'});return}await db.$transaction(async tx=>{await tx.productSpecification.deleteMany({where:{productId:req.params.id}});for(const [i,s] of specs.entries())await tx.productSpecification.create({data:{productId:req.params.id,label:s.label,value:s.value,displayOrder:i}})});await refreshSnapshot(db);res.status(204).end()}));
app.get('/admin/articles',admin,asyncRoute(async(_req,res)=>{res.json(await db.article.findMany({include:{sections:{orderBy:{position:'asc'}}},orderBy:{title:'asc'}}))}));
app.post('/admin/articles',admin,asyncRoute(async(req,res)=>{const {slug,title,topic,introduction,status}=req.body||{};if(!validSlug(slug)||!text(title)||!text(topic)||status!==undefined&&!allowedStatus.has(status)){res.status(400).json({error:'Invalid article'});return}const row=await db.article.create({data:{id:randomUUID(),slug,title,topic,introduction:String(introduction||''),status:status||'draft'}});await refreshSnapshot(db);res.status(201).json(row)}));
app.patch('/admin/articles/:id',admin,asyncRoute(async(req,res)=>{const {slug,title,topic,introduction,imageKey,status}=req.body||{};if(slug!==undefined&&!validSlug(slug)||status!==undefined&&!allowedStatus.has(status)){res.status(400).json({error:'Invalid article'});return}const row=await db.article.update({where:{id:req.params.id},data:{...(slug!==undefined&&{slug}),...(title!==undefined&&{title}),...(topic!==undefined&&{topic}),...(introduction!==undefined&&{introduction}),...(imageKey!==undefined&&{imageKey}),...(status!==undefined&&{status})}});await refreshSnapshot(db);res.json(row)}));
app.put('/admin/articles/:id/sections',admin,asyncRoute(async(req,res)=>{const sections=req.body?.sections;if(!Array.isArray(sections)||sections.length>30||sections.some(s=>!text(s.heading)||!text(s.body))){res.status(400).json({error:'Invalid sections'});return}await db.$transaction(async tx=>{await tx.articleSection.deleteMany({where:{articleId:req.params.id}});for(const [position,s] of sections.entries())await tx.articleSection.create({data:{articleId:req.params.id,position,heading:s.heading,body:s.body}})});await refreshSnapshot(db);res.status(204).end()}));
app.delete('/admin/articles/:id',admin,asyncRoute(async(req,res)=>{await db.article.update({where:{id:req.params.id},data:{status:'archived'}});await refreshSnapshot(db);res.status(204).end()}));
app.get('/admin/promotions',admin,asyncRoute(async(_req,res)=>{res.json(await db.promotion.findMany({include:{products:true},orderBy:{startsOn:'desc'}}))}));
app.post('/admin/promotions',admin,asyncRoute(async(req,res)=>{const {name,percentOff,startsOn,endsOn,productIds}=req.body||{};if(!text(name)||!Number.isInteger(percentOff)||percentOff<1||percentOff>100||!/^\d{4}-\d{2}-\d{2}$/.test(startsOn)||!/^\d{4}-\d{2}-\d{2}$/.test(endsOn)||startsOn>endsOn||!Array.isArray(productIds)){res.status(400).json({error:'Invalid promotion'});return}const row=await db.promotion.create({data:{id:randomUUID(),name,percentOff,startsOn:new Date(`${startsOn}T00:00:00Z`),endsOn:new Date(`${endsOn}T00:00:00Z`),products:{create:productIds.map((productId:string)=>({productId}))}}});await refreshSnapshot(db);res.status(201).json(row)}));
app.patch('/admin/promotions/:id',admin,asyncRoute(async(req,res)=>{const {active}=req.body||{};if(![0,1].includes(active)){res.status(400).json({error:'Invalid active status'});return}const row=await db.promotion.update({where:{id:req.params.id},data:{active}});await refreshSnapshot(db);res.json(row)}));
app.delete('/admin/promotions/:id',admin,asyncRoute(async(req,res)=>{await db.promotion.delete({where:{id:req.params.id}});await refreshSnapshot(db);res.status(204).end()}));
app.use((error:unknown,_req:Request,res:Response,_next:NextFunction)=>{
  if(error instanceof Prisma.PrismaClientKnownRequestError){res.status(error.code==='P2025'?404:error.code==='P2002'?409:400).json({error:error.code});return}
  console.error(error);res.status(500).json({error:'Server error'});
});
refreshSnapshot(db).then(()=>{
  app.listen(Number(process.env.API_PORT||8100),'127.0.0.1',()=>console.log(`Aura Volt API listening on ${process.env.API_PORT||8100}`));
}).catch(error=>{console.error('Could not load PostgreSQL catalogue',error);process.exitCode=1;void db.$disconnect()});
