import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
const live=Boolean(process.env.DATABASE_URL);
const env={...process.env,...(live?{LIVE_CATALOGUE:'1',STOREFRONT_PATH:resolve('lib/storefront.generated.json')}:{})};
const children=[];
if(!live||!existsSync('lib/storefront.generated.json')){
  const p=spawn(process.execPath,['scripts/prepare-storefront.mjs'],{stdio:'inherit',env});
  await new Promise((ok,fail)=>{p.on('exit',code=>code===0?ok():fail(Error('Could not prepare storefront')))});
}
if(live)children.push(spawn('npm',['run','dev','--prefix','api'],{stdio:'inherit',env}));
children.push(spawn(process.execPath,['node_modules/next/dist/bin/next','dev',...process.argv.slice(2)],{stdio:'inherit',env}));
function close(){for(const c of children)c.kill()}
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,close);
for(const c of children)c.on('exit',code=>{close();process.exitCode=code||0});
