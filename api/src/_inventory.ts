import type {Express,Request,Response,NextFunction} from 'express';
import {type PrismaClient} from '@prisma/client';
import {createHash,randomUUID} from 'node:crypto';
import {applyMovement,InventoryValidationError} from './_inventory-math.js';
import {refreshSnapshot} from './snapshot.js';
class UserError extends Error{constructor(message:string,public status=400){super(message)}}
const day=(v:unknown)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const uuid=(v:unknown)=>typeof v==='string'&&/^[a-f0-9-]{36}$/i.test(v);
const json=(_key:string,value:unknown)=>{if(typeof value!=='bigint')return value;const number=Number(value);if(!Number.isSafeInteger(number))throw new Error('Inventory total exceeds safe numeric range');return number};
const send=(res:Response,value:unknown,status=200)=>res.status(status).type('json').send(JSON.stringify(value,json));
type ProductRow={id:string;stock_quantity:number;status:string};
type Account={quantity:number;value_centimes:bigint};
type Move={id:string;seq:bigint;product_id:string;kind:string;quantity_delta:number;inventory_delta_centimes:bigint;revenue_centimes:bigint;profit_centimes:bigint;request_hash:string};
export function registerInventory(app:Express,db:PrismaClient,admin:(req:Request,res:Response,next:NextFunction)=>void|Promise<void>){
 const wrap=(fn:(req:Request,res:Response)=>Promise<unknown>)=>async(req:Request,res:Response)=>{try{await fn(req,res)}catch(e){if(e instanceof UserError){res.status(e.status).json({error:e.message});return}console.error('Inventory operation failed',e);res.status(503).json({error:'Le suivi du stock est momentanément indisponible. Veuillez réessayer.'})}};
 const period=(req:Request)=>{const from=req.query.from||'2000-01-01',to=req.query.to||'2100-12-31';if(!day(from)||!day(to)||from>to)throw new UserError('Choisissez une période valide.');return {from:String(from),to:String(to)}};
 app.get('/admin/inventory',admin,wrap(async(req,res)=>{
  const {from,to}=period(req);
  const products=await db.$queryRaw`SELECT p.id,p.name,p.sku,p.image_key,p.stock_quantity,p.stock_active,p.price_centimes,p.status,
   a.quantity,a.value_centimes, a.product_id IS NOT NULL AS initialized,
   (SELECT COALESCE(SUM(m.quantity_delta),0)::int FROM inventory_movement m WHERE m.product_id=p.id AND m.kind='purchase' AND NOT EXISTS(SELECT 1 FROM inventory_movement r WHERE r.reverses_id=m.id)) AS received,
   (SELECT COALESCE(-SUM(m.quantity_delta),0)::int FROM inventory_movement m WHERE m.product_id=p.id AND m.kind='sale' AND NOT EXISTS(SELECT 1 FROM inventory_movement r WHERE r.reverses_id=m.id)) AS sold
   FROM product p LEFT JOIN inventory_account a ON a.product_id=p.id ORDER BY p.name`;
  const summary=await db.$queryRaw<Array<Record<string,bigint>>>`SELECT
   COALESCE((SELECT SUM(revenue_centimes) FROM inventory_movement WHERE occurred_on BETWEEN ${from}::date AND ${to}::date),0)::bigint AS revenue,
   COALESCE((SELECT SUM(profit_centimes) FROM inventory_movement WHERE occurred_on BETWEEN ${from}::date AND ${to}::date),0)::bigint AS gross,
   COALESCE((SELECT SUM(amount_centimes) FROM operating_expense WHERE cancelled_at IS NULL AND occurred_on BETWEEN ${from}::date AND ${to}::date),0)::bigint AS expenses,
   COALESCE((SELECT SUM(value_centimes) FROM inventory_account),0)::bigint AS stock_value,
   (SELECT COUNT(*) FROM product p WHERE p.stock_quantity>0 AND NOT EXISTS(SELECT 1 FROM inventory_account a WHERE a.product_id=p.id))::bigint AS unvalued`;
  send(res,{products,summary:summary[0]});
 }));
 app.get('/admin/inventory/movements',admin,wrap(async(req,res)=>{
  const {from,to}=period(req),productId=String(req.query.productId||''),offset=Number(req.query.offset||0);
  if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)throw new UserError('La page demandée est invalide.');
  const rows=await db.$queryRaw`SELECT m.*,p.name,p.sku,EXISTS(SELECT 1 FROM inventory_movement r WHERE r.reverses_id=m.id) AS reversed,
   m.kind NOT IN ('opening','reversal') AND NOT EXISTS(SELECT 1 FROM inventory_movement r WHERE r.reverses_id=m.id) AND NOT EXISTS(SELECT 1 FROM inventory_movement n WHERE n.product_id=m.product_id AND n.seq>m.seq AND n.kind<>'reversal' AND NOT EXISTS(SELECT 1 FROM inventory_movement r WHERE r.reverses_id=n.id)) AS can_reverse
   FROM inventory_movement m JOIN product p ON p.id=m.product_id
   WHERE m.occurred_on BETWEEN ${from}::date AND ${to}::date AND (${productId}='' OR m.product_id=${productId}) ORDER BY m.seq DESC LIMIT 51 OFFSET ${offset}`;
  const list=rows as unknown[];send(res,{rows:list.slice(0,50),hasMore:list.length>50});
 }));
 app.post('/admin/inventory/movements',admin,wrap(async(req,res)=>{
  const {id,productId,kind,quantity,unitPriceCentimes,occurredOn,note=''}=req.body||{};
  if(!uuid(id)||typeof productId!=='string'||!['opening','purchase','sale','loss'].includes(kind)||!Number.isSafeInteger(quantity)||quantity<0||quantity>1000000||!Number.isSafeInteger(unitPriceCentimes)||unitPriceCentimes<0||unitPriceCentimes>1000000000||!day(occurredOn)||typeof note!=='string'||note.length>500)throw new UserError('Vérifiez le produit, la quantité, la date et le montant.');
  const hash=createHash('sha256').update(JSON.stringify({productId,kind,quantity,unitPriceCentimes,occurredOn,note})).digest('hex');
  await db.$transaction(async tx=>{
   const [p]=await tx.$queryRaw<ProductRow[]>`SELECT id,stock_quantity,status FROM product WHERE id=${productId} FOR UPDATE`;
   if(!p)throw new UserError('Ce produit est introuvable.',404);
   const [existing]=await tx.$queryRaw<Move[]>`SELECT * FROM inventory_movement WHERE id=${id}`;
   if(existing){if(existing.request_hash!==hash)throw new UserError('Cette opération a déjà été utilisée.',409);return}
   if(p.status==='archived')throw new UserError('Réactivez ce produit avant de modifier son stock.');
   let [a]=await tx.$queryRaw<Account[]>`SELECT quantity,value_centimes FROM inventory_account WHERE product_id=${productId}`;
   if(!a){if(kind!=='opening'&&p.stock_quantity>0)throw new UserError('Renseignez d’abord la quantité et le coût du stock de départ.');a={quantity:0,value_centimes:0n};await tx.$executeRaw`INSERT INTO inventory_account(product_id,quantity,value_centimes) VALUES(${productId},0,0)`}
   else if(kind==='opening')throw new UserError('Le stock de départ est déjà enregistré. Utilisez une entrée, une vente ou une sortie.');
   if(p.stock_quantity!==a.quantity&&kind!=='opening')throw new UserError('Le stock a changé en dehors du journal. Veuillez contacter votre responsable avant de continuer.',409);
   let next;try{next=applyMovement({quantity:a.quantity,value:a.value_centimes},kind,quantity,unitPriceCentimes)}catch(e){if(e instanceof InventoryValidationError)throw new UserError(e.message);throw e}
   await tx.$executeRaw`UPDATE inventory_account SET quantity=${next.quantity},value_centimes=${next.value},updated_at=now() WHERE product_id=${productId}`;
   await tx.product.update({where:{id:productId},data:{stockQuantity:next.quantity,stockActive:1}});
   await tx.$executeRaw`INSERT INTO inventory_movement(id,product_id,kind,quantity_delta,inventory_delta_centimes,revenue_centimes,profit_centimes,unit_price_centimes,quantity_after,value_after_centimes,occurred_on,note,request_hash,created_by)
    VALUES(${id},${productId},${kind},${next.delta},${next.inventory},${next.revenue},${next.profit},${BigInt(unitPriceCentimes)},${next.quantity},${next.value},${occurredOn}::date,${note},${hash},${String(res.locals.adminId)})`;
  });
  await refreshSnapshot(db).catch(e=>console.error('Inventory snapshot refresh failed',e));send(res,{id},201);
 }));
 app.post('/admin/inventory/movements/:id/reverse',admin,wrap(async(req,res)=>{
  await db.$transaction(async tx=>{
   const [m]=await tx.$queryRaw<Move[]>`SELECT * FROM inventory_movement WHERE id=${req.params.id}`;
   if(!m)throw new UserError('Ce mouvement est introuvable.',404);
   await tx.$queryRaw`SELECT id FROM product WHERE id=${m.product_id} FOR UPDATE`;
   const [already]=await tx.$queryRaw<Move[]>`SELECT * FROM inventory_movement WHERE reverses_id=${m.id}`;
   if(already)return;
   const [last]=await tx.$queryRaw<Move[]>`SELECT m.* FROM inventory_movement m WHERE m.product_id=${m.product_id} AND m.kind<>'reversal' AND NOT EXISTS(SELECT 1 FROM inventory_movement r WHERE r.reverses_id=m.id) ORDER BY m.seq DESC LIMIT 1`;
   if(m.kind==='opening'||m.kind==='reversal'||last?.id!==m.id)throw new UserError('Annulez d’abord les mouvements plus récents de ce produit. Le stock de départ ne peut pas être annulé.');
   const [a]=await tx.$queryRaw<Account[]>`SELECT * FROM inventory_account WHERE product_id=${m.product_id}`;
   const quantity=a.quantity-m.quantity_delta,value=a.value_centimes-m.inventory_delta_centimes;
   if(quantity<0||value<0n)throw new UserError('Cette annulation ne correspond plus au stock disponible.');
   await tx.$executeRaw`UPDATE inventory_account SET quantity=${quantity},value_centimes=${value},updated_at=now() WHERE product_id=${m.product_id}`;
   await tx.product.update({where:{id:m.product_id},data:{stockQuantity:quantity,stockActive:1}});
   await tx.$executeRaw`INSERT INTO inventory_movement(id,product_id,kind,quantity_delta,inventory_delta_centimes,revenue_centimes,profit_centimes,quantity_after,value_after_centimes,occurred_on,note,reverses_id,request_hash,created_by)
    VALUES(${randomUUID()},${m.product_id},'reversal',${-m.quantity_delta},${-m.inventory_delta_centimes},${-m.revenue_centimes},${-m.profit_centimes},${quantity},${value},${new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}::date,'Annulation du mouvement',${m.id},'',${String(res.locals.adminId)})`;
  });await refreshSnapshot(db).catch(e=>console.error('Inventory snapshot refresh failed',e));send(res,{ok:true});
 }));
 app.get('/admin/inventory/expenses',admin,wrap(async(req,res)=>{const {from,to}=period(req);const offset=Number(req.query.offset||0);if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)throw new UserError('La page demandée est invalide.');const rows=await db.$queryRaw<unknown[]>`SELECT * FROM operating_expense WHERE occurred_on BETWEEN ${from}::date AND ${to}::date ORDER BY occurred_on DESC,created_at DESC LIMIT 51 OFFSET ${offset}`;send(res,{rows:rows.slice(0,50),hasMore:rows.length>50})}));
 app.post('/admin/inventory/expenses',admin,wrap(async(req,res)=>{
  const {id,label,category,amountCentimes,occurredOn,note=''}=req.body||{};
  if(!uuid(id)||typeof label!=='string'||!label.trim()||label.length>150||!['transport','loyer','salaires','energie','entretien','publicite','autre'].includes(category)||!Number.isSafeInteger(amountCentimes)||amountCentimes<=0||amountCentimes>1000000000000||!day(occurredOn)||typeof note!=='string'||note.length>500)throw new UserError('Vérifiez le libellé, le montant et la date de la dépense.');
  const rows=await db.$queryRaw<Array<{id:string;label:string;category:string;amount_centimes:bigint;occurred_on:Date;note:string}>>`SELECT * FROM operating_expense WHERE id=${id}`;
  if(rows.length){const old=rows[0];if(old.label!==label.trim()||old.category!==category||old.amount_centimes!==BigInt(amountCentimes)||old.occurred_on.toISOString().slice(0,10)!==occurredOn||old.note!==note)throw new UserError('Cette opération a déjà été utilisée.',409);send(res,{id});return}
  await db.$executeRaw`INSERT INTO operating_expense(id,label,category,amount_centimes,occurred_on,note,created_by) VALUES(${id},${label.trim()},${category},${BigInt(amountCentimes)},${occurredOn}::date,${note},${String(res.locals.adminId)})`;send(res,{id},201);
 }));
 app.post('/admin/inventory/expenses/:id/cancel',admin,wrap(async(req,res)=>{const changed=await db.$executeRaw`UPDATE operating_expense SET cancelled_at=COALESCE(cancelled_at,now()) WHERE id=${req.params.id}`;if(!changed)throw new UserError('Cette dépense est introuvable.',404);send(res,{ok:true})}));
}
