// Run on the existing Aura Volt VPS after git pull. Never prints database credentials.
import {existsSync,openSync,closeSync,statSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
function run(command,args,options={}){const r=spawnSync(command,args,{cwd:root,stdio:'inherit',...options});if(r.error||r.status!==0)throw Error('Une étape a échoué. Le processus API n’a pas été redémarré automatiquement.');return r}
try{
 if(process.getuid?.()!==0)throw Error('Lancez cette mise à jour depuis la session root du VPS.');
 if(existsSync('api/.env'))process.loadEnvFile('api/.env');
 let apps;try{apps=JSON.parse(spawnSync('pm2',['jlist'],{encoding:'utf8'}).stdout)}catch{throw Error('Impossible de lire les processus de ce serveur.')}
 const app=apps.find(a=>a.name==='aura-volt-api');if(!app)throw Error('Le processus aura-volt-api est introuvable. Aucune autre application n’a été modifiée.');
 const databaseUrl=process.env.DATABASE_URL||app.pm2_env?.DATABASE_URL;let db;
 try{db=new URL(databaseUrl)}catch{throw Error('La connexion à la base Aura Volt est introuvable dans api/.env ou dans son processus PM2.')}
 const database=decodeURIComponent(db.pathname.slice(1)),role=decodeURIComponent(db.username);
 if(database!=='auravolt'||!role)throw Error('La configuration ne correspond pas à la base auravolt. Mise à jour arrêtée.');
 const backup='/root/auravolt-before-inventory-'+new Date().toISOString().replace(/[:.]/g,'-')+'.dump';
 const file=openSync(backup,'wx',0o600);try{run('sudo',['-u','postgres','pg_dump','-Fc','-d',database],{stdio:['ignore',file,'inherit']})}finally{closeSync(file)}
 if(!statSync(backup).size)throw Error('La sauvegarde est vide. Mise à jour arrêtée.');
 console.log('Sauvegarde créée : '+backup);
 run('sudo',['-u','postgres','psql','-d',database,'-v','ON_ERROR_STOP=1','-f','database/009_inventory_finance.sql']);
 run('sudo',['-u','postgres','psql','-d',database,'-v','ON_ERROR_STOP=1','-v','app_role='+role],{input:'GRANT SELECT, INSERT, UPDATE, DELETE ON inventory_account, inventory_movement, operating_expense TO :"app_role";\nGRANT USAGE, SELECT ON SEQUENCE inventory_movement_seq_seq TO :"app_role";\n',stdio:['pipe','inherit','inherit']});
 run('npm',['ci','--prefix','api']);run('npm',['run','db:generate','--prefix','api']);run('npm',['run','typecheck','--prefix','api']);
 run('pm2',['restart','aura-volt-api']);
 let ready=false;for(let attempt=0;attempt<10;attempt++){try{const r=await fetch('http://127.0.0.1:8100/health',{signal:AbortSignal.timeout(3000)});const protectedRoute=await fetch('http://127.0.0.1:8100/admin/inventory',{signal:AbortSignal.timeout(3000)});if(r.ok&&protectedRoute.status===401){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,1000))}
 if(!ready)throw Error('Le redémarrage doit être vérifié. Consultez pm2 logs aura-volt-api --lines 30 --nostream.');
 console.log('Gestion du stock et des dépenses activée. Les quantités existantes ont été conservées.');
}catch(error){console.error(error.message);process.exitCode=1}
