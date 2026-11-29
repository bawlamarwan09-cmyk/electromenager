import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is required for live catalogue');
const env={...process.env,LIVE_CATALOGUE:'1',STOREFRONT_PATH:resolve(process.env.STOREFRONT_PATH||'lib/storefront.generated.json')};
const children=[
  spawn('npm',['run','start','--prefix','api'],{stdio:'inherit',env}),
  spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',process.env.PORT||'3000'],{stdio:'inherit',env})
];
let ending=false;
function stop(code=0){if(ending)return;ending=true;for(const child of children)child.kill('SIGTERM');process.exitCode=code}
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>stop());
for(const child of children)child.on('exit',code=>stop(code||0));
