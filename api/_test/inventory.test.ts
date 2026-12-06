import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import express from 'express';
import {Prisma,type PrismaClient} from '@prisma/client';
import {PGlite} from '@electric-sql/pglite';
import {applyMovement} from '../src/_inventory-math.js';
import {registerInventory} from '../src/_inventory.js';

test('weighted cost, partial sales and last-unit rounding preserve all centimes',()=>{
 let b={quantity:0,value:0n};let n=applyMovement(b,'opening',3,100);n=applyMovement(n,'purchase',2,200);
 assert.equal(n.value,700n);assert.equal(n.quantity,5);
 const sale=applyMovement(n,'sale',2,300);assert.equal(sale.inventory,-280n);assert.equal(sale.profit,320n);
 const end=applyMovement(sale,'sale',3,300);assert.equal(end.value,0n);assert.equal(end.quantity,0);
 assert.throws(()=>applyMovement(end,'sale',1,300),/stock disponible/);
 assert.throws(()=>applyMovement(end,'loss',0,0),/quantité/);
 const round=applyMovement({quantity:3,value:100n},'sale',1,100);assert.equal(round.value,67n);
 const last=applyMovement(round,'loss',2,0);assert.equal(last.value,0n);assert.equal(last.profit,-67n);
});

test('PostgreSQL ledger API: auth, migration, purchases, sale, losses, reversal, expenses and retry safety',async()=>{
 const pg=new PGlite();await pg.exec(`CREATE TABLE product(id TEXT PRIMARY KEY,name TEXT,sku TEXT,image_key TEXT,status TEXT DEFAULT 'published',stock_quantity INT DEFAULT 0,stock_active INT DEFAULT 0,price_centimes INT);INSERT INTO product(id,name,sku,stock_quantity) VALUES ('p','Machine test','TEST',10),('q','Second produit','TEST2',0)`);
 const migration=await readFile(new URL('../../database/009_inventory_finance.sql',import.meta.url),'utf8');await pg.exec(migration);await pg.exec(migration);
 // This adapter executes the actual Prisma parameterized SQL against PostgreSQL WASM.
 const adapter=(connection:any):any=>({
  $queryRaw:async(strings:TemplateStringsArray,...values:unknown[])=>{const sql=Prisma.sql(strings,...values as any[]);const result=await connection.query(sql.text,sql.values);return result.rows.map((row:any)=>{for(const field of result.fields)if(field.dataTypeID===20&&row[field.name]!==null)row[field.name]=BigInt(row[field.name]);return row})},
  $executeRaw:async(strings:TemplateStringsArray,...values:unknown[])=>{const sql=Prisma.sql(strings,...values as any[]);return (await connection.query(sql.text,sql.values)).affectedRows},
  product:{update:async({where,data}:any)=>{await connection.query('UPDATE product SET stock_quantity=$1,stock_active=$2 WHERE id=$3',[data.stockQuantity,data.stockActive,where.id]);return {id:where.id}}},
 });
 const db=adapter(pg);db.$transaction=(fn:any)=>pg.transaction(tx=>fn(adapter(tx)));
 const app=express();app.use(express.json());registerInventory(app,db as PrismaClient,(req,res,next)=>{if(req.header('authorization')!=='Bearer test'){res.status(401).end();return}res.locals.adminId='tester';next()});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');const address=server.address() as {port:number};const url='http://127.0.0.1:'+address.port;
 const request=async(path:string,body?:unknown)=>{const r=await fetch(url+'/admin/inventory'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer test'},...(body?{body:JSON.stringify(body)}:{})});const data=await r.json();return {status:r.status,data}};
 const movement=(kind:string,quantity:number,unitPriceCentimes:number)=>({id:randomUUID(),productId:'p',kind,quantity,unitPriceCentimes,occurredOn:'2026-12-06',note:'test'});
 const oldError=console.error;console.error=(...args)=>{if(String(args[0]).startsWith('Inventory snapshot refresh failed'))return;oldError(...args)};
 try{
  assert.equal((await fetch(url+'/admin/inventory')).status,401);
  assert.equal((await request('/movements',movement('purchase',1,100))).status,400);
  const opening=movement('opening',10,10000);assert.equal((await request('/movements',opening)).status,201);
  assert.equal((await request('/movements',opening)).status,201); // idempotent retry
  assert.equal((await request('/movements',{...opening,quantity:11})).status,409);
  const purchase=movement('purchase',10,20000);assert.equal((await request('/movements',purchase)).status,201);
  const sale=movement('sale',4,25000);assert.equal((await request('/movements',sale)).status,201);
  assert.equal((await request('/movements',movement('sale',100,1))).status,400);
  let overview=(await request('')).data;assert.equal(overview.summary.revenue,100000);assert.equal(overview.summary.gross,40000);assert.equal(overview.summary.stock_value,240000);
  const expense={id:randomUUID(),label:'Transport',category:'transport',amountCentimes:5000,occurredOn:'2026-12-06'};
  assert.equal((await request('/expenses',expense)).status,201);assert.equal((await request('/expenses',expense)).status,200);
  overview=(await request('')).data;assert.equal(overview.summary.gross-overview.summary.expenses,35000);
  assert.equal((await request('/movements/'+purchase.id+'/reverse',{})).status,400);
  assert.equal((await request('/movements/'+sale.id+'/reverse',{})).status,200);assert.equal((await request('/movements/'+sale.id+'/reverse',{})).status,200);
  overview=(await request('')).data;assert.equal(overview.summary.revenue,0);assert.equal(overview.summary.stock_value,300000);
  const loss=movement('loss',2,0);assert.equal((await request('/movements',loss)).status,201);overview=(await request('')).data;assert.equal(overview.summary.gross,-30000);assert.equal(overview.summary.stock_value,270000);
  assert.equal((await request('/expenses/'+expense.id+'/cancel',{})).status,200);assert.equal((await request('')).data.summary.expenses,0);
  assert.equal((await request('/movements/'+loss.id+'/reverse',{})).status,200);
  assert.equal((await request('/movements/'+purchase.id+'/reverse',{})).status,200);overview=(await request('')).data;assert.equal(overview.summary.stock_value,100000);assert.equal(overview.products.find((p:any)=>p.id==='p').stock_quantity,10);
  const initialQ={...movement('opening',10,100),productId:'q'};assert.equal((await request('/movements',initialQ)).status,201);
  const attempts=await Promise.all([request('/movements',{...movement('sale',7,200),productId:'q'}),request('/movements',{...movement('sale',7,200),productId:'q'})]);
  assert.deepEqual(attempts.map(r=>r.status).sort(),[201,400]);assert.equal((await request('')).data.products.find((p:any)=>p.id==='q').stock_quantity,3);
  const journal=(await request('/movements')).data;assert.ok(journal.rows.some((m:any)=>m.kind==='reversal'));assert.ok(journal.rows.some((m:any)=>m.reversed));
  assert.equal((await request('?from=2026-02-31&to=2026-12-06')).status,400);
 }finally{console.error=oldError;server.close();await pg.close()}
});
