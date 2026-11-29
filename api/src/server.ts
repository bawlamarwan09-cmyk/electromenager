import express,{type Request,type Response,type NextFunction} from 'express';
import cors from 'cors';
import {Prisma,PrismaClient} from '@prisma/client';
import {randomBytes,createHash,scryptSync,timingSafeEqual,randomUUID} from 'node:crypto';

const db=new PrismaClient();
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'1mb'}));
app.use(cors({origin:process.env.STOREFRONT_ORIGIN||'http://localhost:3000',credentials:true}));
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
    next();
  }catch(error){next(error)}
}
app.post('/auth/logout',admin,asyncRoute(async(req,res)=>{const token=req.header('authorization')!.slice(7);await db.session.deleteMany({where:{tokenHash:tokenHash(token)}});res.status(204).end()}));

app.get('/catalogue',asyncRoute(async(_req,res)=>{
  const [universes,categories,brands,products]=await Promise.all([
    db.universe.findMany({orderBy:{name:'asc'}}),db.category.findMany({orderBy:{name:'asc'},include:{universe:true}}),
    db.brand.findMany({orderBy:{name:'asc'}}),db.product.findMany({where:{status:'published'},include:{brand:true,category:true,images:{orderBy:{displayOrder:'asc'}},specifications:{orderBy:{displayOrder:'asc'}}},orderBy:{name:'asc'}})
  ]);
  res.json({universes,categories,brands,products});
}));
app.get('/admin/categories',admin,asyncRoute(async(_req,res)=>{res.json(await db.category.findMany({include:{universe:true,_count:{select:{products:true}}},orderBy:{name:'asc'}}))}));
app.post('/admin/categories',admin,asyncRoute(async(req,res)=>{
  const {slug,name,universeId}=req.body||{};
  if(!validSlug(slug)||!text(name)||!text(universeId)){res.status(400).json({error:'Invalid category'});return}
  res.status(201).json(await db.category.create({data:{id:randomUUID(),slug,name:name.trim(),universeId,advice:String(req.body.advice||'')}}));
}));
app.patch('/admin/categories/:id',admin,asyncRoute(async(req,res)=>{
  const {slug,name,advice,universeId}=req.body||{};
  if(slug!==undefined&&!validSlug(slug)||name!==undefined&&!text(name)){res.status(400).json({error:'Invalid category'});return}
  res.json(await db.category.update({where:{id:req.params.id},data:{...(slug!==undefined&&{slug}),...(name!==undefined&&{name}),...(advice!==undefined&&{advice:String(advice)}),...(universeId!==undefined&&{universeId})}}));
}));
app.delete('/admin/categories/:id',admin,asyncRoute(async(req,res)=>{await db.category.delete({where:{id:req.params.id}});res.status(204).end()}));
app.get('/admin/products',admin,asyncRoute(async(req,res)=>{res.json(await db.product.findMany({where:req.query.categoryId?{categoryId:String(req.query.categoryId)}:{},include:{brand:true,category:true,images:true,specifications:true},orderBy:{name:'asc'}}))}));
app.post('/admin/products',admin,asyncRoute(async(req,res)=>{
  const {slug,sku,name,description,brandId,categoryId,priceCentimes}=req.body||{};
  if(!validSlug(slug)||!text(sku)||!text(name)||!text(brandId)||!text(categoryId)||!cents(priceCentimes??null)){res.status(400).json({error:'Invalid product'});return}
  res.status(201).json(await db.product.create({data:{id:randomUUID(),slug,sku,name,description:String(description||''),brandId,categoryId,priceCentimes:priceCentimes??null}}));
}));
app.patch('/admin/products/:id',admin,asyncRoute(async(req,res)=>{
  const permitted=['slug','sku','name','description','brandId','categoryId','imageKey','priceCentimes','status','stockActive','stockQuantity'] as const;
  const data:Record<string,unknown>={};
  for(const key of permitted)if(Object.hasOwn(req.body||{},key))data[key]=req.body[key];
  if(data.slug!==undefined&&!validSlug(data.slug)||data.status!==undefined&&!allowedStatus.has(String(data.status))||data.priceCentimes!==undefined&&!cents(data.priceCentimes)||data.stockActive!==undefined&&![0,1].includes(Number(data.stockActive))||data.stockQuantity!==undefined&&(!Number.isSafeInteger(data.stockQuantity)||Number(data.stockQuantity)<0)){res.status(400).json({error:'Invalid product update'});return}
  res.json(await db.product.update({where:{id:req.params.id},data:data as Prisma.ProductUpdateInput}));
}));
app.delete('/admin/products/:id',admin,asyncRoute(async(req,res)=>{await db.product.update({where:{id:req.params.id},data:{status:'archived'}});res.status(204).end()}));
app.use((error:unknown,_req:Request,res:Response,_next:NextFunction)=>{
  if(error instanceof Prisma.PrismaClientKnownRequestError){res.status(error.code==='P2025'?404:error.code==='P2002'?409:400).json({error:error.code});return}
  console.error(error);res.status(500).json({error:'Server error'});
});
app.listen(Number(process.env.API_PORT||8100),'127.0.0.1',()=>console.log(`Aura Volt API listening on ${process.env.API_PORT||8100}`));
