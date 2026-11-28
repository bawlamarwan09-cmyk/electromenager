"""Private catalogue manager. Run 'python dashboard/manage.py --help'."""
from interface import shell, listing
import catalogue_ui
import uploads
from decimal import Decimal, InvalidOperation
import re
import unicodedata
import argparse
import contextlib
import datetime
import getpass
import hashlib
import hmac
import html
import json
import os
from pathlib import Path
import secrets
import sqlite3
import time
import threading
import sys
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = sorted((ROOT / 'database').glob('[0-9]*.sql'))
PG = os.environ.get('DATABASE_URL')
ORIGIN = os.environ.get('DASHBOARD_ORIGIN', 'http://127.0.0.1:8100').rstrip('/')
ESC = lambda value: html.escape(str(value), quote=True)
LABELS = dict(catalogue_universe='Univers', category='Catégories', brand='Marques',
              product='Produits', product_specification='Caractéristiques', product_comparison='Comparaisons',
              article='Articles', article_section='Sections', article_source='Sources',
              article_product='Produits des articles', article_category='Catégories des articles',
              article_brand='Marques des articles', promotion='Promotions', promotion_product='Produits en promotion', product_image='Photos des produits')
FIELDS = dict(id='Identifiant', slug='Slug URL', name='Nom', title='Titre', topic='Thème',
              category_id='Catégorie', brand_id='Marque', product_id='Produit', article_id='Article',
              universe_id='Univers', promotion_id='Promotion', product_a_id='Premier modèle',
              product_b_id='Deuxième modèle', stock_active='Suivi du stock', stock_quantity='Quantité en stock',
              percent_off='Remise (%)', starts_on='Début (inclus)', ends_on='Fin (incluse)', active='Activation',
              price_centimes='Prix en centimes de DH', image_key='Image', status='Statut', sku='Référence',
              advice='Conseil', guide_slug='Slug du guide principal', value='Valeur', label='Libellé',
              display_order='Ordre', heading='Sous-titre', body='Texte', url='Lien source')
FLAGS = {'active', 'stock_active'}
SNAPSHOT_LOCK = threading.Lock()
SNAPSHOT_UPDATED = 0.0

def refresh_storefront(force=False):
    global SNAPSHOT_UPDATED
    if os.environ.get('LIVE_CATALOGUE') != '1':
        return
    with SNAPSHOT_LOCK:
        if not force and time.monotonic()-SNAPSHOT_UPDATED<1:
            return
        sys.path.insert(0,str(ROOT/'scripts'))
        from storefront import export
        export()
        SNAPSHOT_UPDATED=time.monotonic()

STYLE = Path(__file__).with_name('admin.css').read_text()
NAV_LABELS = dict(LABELS, home='Catégories', stock='Stock')
FIELDS.update(availability='Disponibilité', position='Ordre', description='Description', image_url='Lien de la photo', alt_text='Description de la photo')

@contextlib.contextmanager
def database():
    if PG:
        import psycopg
        conn = psycopg.connect(PG)
    else:
        file = Path(os.environ.get('DASHBOARD_DB', Path.home() / '.aura-volt' / 'catalogue.sqlite'))
        file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        conn = sqlite3.connect(file)
        conn.execute('PRAGMA foreign_keys=ON')
    try:
        yield conn
        conn.commit()
    except BaseException:
        conn.rollback()
        raise
    finally:
        conn.close()

def query(conn, sql, values=()):
    return conn.execute(sql.replace('?', '%s') if PG else sql, values)

def script(conn, path):
    if PG:
        conn.execute(path.read_text())
    else:
        conn.executescript(path.read_text())

def metadata():
    with sqlite3.connect(':memory:') as db:
        for path in SCHEMA:
            db.executescript(path.read_text())
        data = {}
        for table in LABELS:
            columns = db.execute(f'pragma table_info({table})').fetchall()
            keys = [c[1] for c in sorted(columns,key=lambda c:c[5]) if c[5]]
            refs = {r[3]:(r[2],r[4]) for r in db.execute(f'pragma foreign_key_list({table})') if r[4]=='id'}
            data[table] = (columns, keys, refs)
        return data

META = metadata()

def password_hash(password, salt):
    return hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=32768,r=8,p=1,maxmem=64*1024**2).hex()

def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()

def href(table, keys):
    return '/edit?' + html.escape(urlencode({'table':table, **{'k_'+k:v for k,v in keys.items()}}))

class Dashboard(BaseHTTPRequestHandler):
    def respond(self, body, status=200, redirect=None, cookie=None):
        if not redirect and not body.startswith('<div class="layout">'):
            body='<main class="panel"><div class="brand">Aura <b>Volt</b></div>'+body+'</main>'
        payload = ('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aura Volt · Administration</title><style>'+STYLE+'</style><body>'+body+'</body></html>').encode()
        self.send_response(status)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; img-src 'self' https:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
        if redirect: self.send_header('Location',redirect)
        if cookie is not None:
            self.send_header('Set-Cookie','av_session='+cookie+'; Path=/; HttpOnly; SameSite=Strict'+('; Secure' if ORIGIN.startswith('https://') else '')+('; Max-Age=0' if not cookie else ''))
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def session(self, db):
        cookies = SimpleCookie()
        cookies.load(self.headers.get('Cookie',''))
        token = cookies['av_session'].value if 'av_session' in cookies else ''
        return query(db,'SELECT u.id FROM dashboard_session s JOIN dashboard_user u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1',(digest(token),int(time.time()))).fetchone(),token

    def do_GET(self):
        url=urlsplit(self.path)
        if url.path in ('/catalogue.json','/catalogue-sitemap.xml') and os.environ.get('LIVE_CATALOGUE')=='1':
            try:
                refresh_storefront()
                data=Path(os.environ.get('STOREFRONT_PATH',ROOT/'lib/storefront.generated.json')).read_bytes()
                if url.path=='/catalogue-sitemap.xml':
                    from seo_sitemap import render
                    data=render(json.loads(data))
            except Exception:
                return self.respond('Catalogue temporairement indisponible',503)
            self.send_response(200)
            self.send_header('Content-Type',('application/xml' if url.path=='/catalogue-sitemap.xml' else 'application/json')+'; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if url.path.startswith(('/images/catalogue-real/', '/images/catalogue-sourced/', '/images/catalogue-uploads/')):
            file=ROOT/'public/images'/Path(url.path).parts[2]/Path(url.path).name
            if file.suffix in ('.webp','.png','.jpg') and file.is_file():
                self.send_response(200)
                self.send_header('Content-Type',{'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[file.suffix])
                self.send_header('X-Content-Type-Options','nosniff')
                self.send_header('Content-Length',str(file.stat().st_size))
                self.end_headers()
                self.wfile.write(file.read_bytes())
                return
            return self.respond('Image introuvable',404)
        args=dict((k,v[0]) for k,v in parse_qs(url.query).items())
        with database() as db:
            user,_=self.session(db)
            if not user:
                return self.respond('<h1>Connexion</h1><form action="/login" method="post"><label>E-mail<input type="email" name="email" required></label><label>Mot de passe<input type="password" name="password" required></label><button>Se connecter</button></form>')
            table=args.get('table','home' if url.path=='/' else 'product')
            if url.path=='/' and table in ('home','stock','product'):
                if table=='home': content=catalogue_ui.home(db,query)
                elif table=='product': content=catalogue_ui.products(db,query,args,href)
                else: content=listing(db,query,'stock',META,FIELDS,NAV_LABELS,href)
                return self.respond(shell(content,table,NAV_LABELS))
            if table not in META: return self.respond('Introuvable',404)
            columns,keys,refs=META[table]
            if url.path=='/edit':
                keyvals={k:args['k_'+k] for k in keys if 'k_'+k in args}
                row=None
                if keyvals:
                    if len(keyvals)!=len(keys): return self.respond('Clé incomplète',400)
                    row=query(db,f"SELECT * FROM {table} WHERE "+' AND '.join(k+'=?' for k in keys),tuple(keyvals.values())).fetchone()
                    if not row: return self.respond('Introuvable',404)
                content=catalogue_ui.product_editor(db,query,columns,row,keyvals,href,digest,args) if table=='product' else self.editor(db,table,columns,refs,row,keyvals,args)
            elif url.path=='/':
                content=listing(db,query,table,META,FIELDS,NAV_LABELS,href)
            else: return self.respond('Introuvable',404)
            self.respond(shell(content,table,NAV_LABELS))

    def editor(self,db,table,columns,refs,row,keys,prefill=None):
        def hidden(k,v): return f'<input type="hidden" name="{ESC(k)}" value="{ESC(v)}">'
        identity=hidden('table',table)+''.join(hidden('k_'+k,v) for k,v in keys.items())
        action='Modifier' if row else 'Ajouter'
        out=f'<p><a href="/?table={table}">{LABELS[table]}</a></p><h1>{action} · {LABELS[table]}</h1><form class="editor" action="/save" method="post">'+identity
        if row and table=='product':
            product_id=row[[c[1] for c in columns].index('id')]
            has_gallery = query(db,"SELECT 1 FROM information_schema.tables WHERE table_name='product_image'").fetchone() if PG else query(db,"SELECT 1 FROM sqlite_master WHERE name='product_image' AND type='table'").fetchone()
            images=query(db,'SELECT image_url,alt_text FROM product_image WHERE product_id=? ORDER BY display_order',(product_id,)).fetchall() if has_gallery else []
            out+='<div class="product-gallery">'+''.join(f'<a href="{ESC(url)}" target="_blank" rel="noopener"><img src="{ESC(url)}" alt="{ESC(alt)}"></a>' for url,alt in images)+'</div>'
        if row:
            out+=hidden('version',digest(json.dumps(list(row),default=str)))
        for i,(_,name,kind,required,default,_) in enumerate(columns):
            value=row[i] if row else (str(default).strip("'") if default is not None else '')
            if not row and name in refs and prefill: value=prefill.get(name,value)
            value='' if value is None else str(value)
            options=None
            if name in refs:
                target,col=refs[name]
                title='title' if target=='article' else 'name'
                options=query(db,f'SELECT {col},{title} FROM {target} ORDER BY {title}').fetchall()
            elif name in FLAGS: options=[('0','Désactivé'),('1','Activé')]
            elif name=='status': options=[('draft','Brouillon'),('published','Publié'),('archived','Archivé')]
            if name=='id' and not row: value=secrets.token_hex(12)
            attr=f'name="{name}"'+(' required' if required else '')
            if options is not None:
                field=f'<select {attr}><option value="">Choisir…</option>'+''.join(f'<option value="{ESC(k)}"'+(' selected' if str(k)==value else '')+f'>{ESC(v)}</option>' for k,v in options)+'</select>'
            elif name in ('description','body','notes','advice','introduction'):
                field=f'<textarea {attr}>{ESC(value)}</textarea>'
            else:
                typ='number' if kind.upper()=='INTEGER' else 'date' if kind.upper()=='DATE' else 'text'
                field=f'<input type="{typ}" {attr} value="{ESC(value)}">'
            out+=f'<label>{ESC(FIELDS.get(name,name.capitalize()))}{field}</label>'
        out+='<div class="actions"><button>Enregistrer</button>'
        if row: out+=' <label><input type="checkbox" name="confirm" value="yes">Confirmer la suppression</label><button class="danger" formaction="/delete" formnovalidate>Supprimer</button>'
        return out+'</div></form>'

    def do_POST(self):
        if self.headers.get('Origin')!=ORIGIN: return self.respond('Origine refusée',403)
        created_files=[]
        committed=False
        try:
            size=int(self.headers.get('Content-Length','0'))
            content_type=self.headers.get('Content-Type','')
            multipart=content_type.lower().startswith('multipart/form-data')
            limit=uploads.MAX_REQUEST if multipart else 200000
            if size<0 or size>limit or (not size and self.path!='/logout'):
                return self.respond('Formulaire trop volumineux (25 Mo maximum).',413)
            body=self.rfile.read(size)
            if multipart: form,photos=uploads.parse(content_type,body)
            else:
                form={k:v[0] for k,v in parse_qs(body.decode(),keep_blank_values=True).items()}
                photos=[]
            with database() as db:
                if self.path=='/login':
                    record=query(db,'SELECT id,password_hash FROM dashboard_user WHERE email=? AND active=1',(form.get('email','').strip().lower(),)).fetchone()
                    salt,expected=record[1].split(':') if record else ('00'*16,'00'*64)
                    if not hmac.compare_digest(password_hash(form.get('password',''),salt),expected) or not record:
                        return self.respond('Identifiants incorrects. <a href="/">Réessayer</a>',401)
                    token=secrets.token_urlsafe(32)
                    query(db,'DELETE FROM dashboard_session WHERE expires_at<=?',(int(time.time()),))
                    query(db,'INSERT INTO dashboard_session VALUES (?,?,?)',(digest(token),record[0],int(time.time())+28800))
                    db.commit()
                    return self.respond('',303,'/',token)
                user,token=self.session(db)
                if not user: return self.respond('Connexion requise',401)
                if self.path=='/logout':
                    query(db,'DELETE FROM dashboard_session WHERE token_hash=?',(digest(token),));db.commit()
                    return self.respond('',303,'/','')
                table=form['table']; columns,keys,_=META[table]
                names=[c[1] for c in columns]
                ids=[form['k_'+k] for k in keys if 'k_'+k in form]
                where=' AND '.join(k+'=?' for k in keys)
                if ids:
                    if len(ids)!=len(keys): raise ValueError()
                    if not PG: db.execute('BEGIN IMMEDIATE')
                    row=query(db,f'SELECT * FROM {table} WHERE '+where+(' FOR UPDATE' if PG else ''),ids).fetchone()
                    if not row or digest(json.dumps(list(row),default=str))!=form.get('version'): return self.respond('Fiche modifiée. Rechargez avant de continuer.',409)
                if self.path=='/delete' and ids and form.get('confirm')=='yes':
                    query(db,f'DELETE FROM {table} WHERE '+where,ids)
                elif self.path=='/save':
                    photo_rows=[]
                    if photos:
                        if table!='product': raise ValueError('Photos réservées aux produits.')
                        for field,extension,payload in photos:
                            path,url=uploads.save(ROOT,extension,payload)
                            created_files.append(path)
                            photo_rows.append(url)
                            if field=='main_photo': form['image_key']=url
                        if not form.get('image_key'): form['image_key']=photo_rows[0]
                    if table=='product' and form.get('simple_product')=='1':
                        price=form.get('price_dh','').strip()
                        if price:
                            try: amount=Decimal(price)*100
                            except InvalidOperation: raise ValueError()
                            if not amount.is_finite() or amount<0 or amount>10**12 or amount!=amount.to_integral_value(): raise ValueError()
                            form['price_centimes']=str(int(amount))
                        else: form['price_centimes']=''
                        if not form.get('slug','').strip():
                            slug=re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',form['name']).encode('ascii','ignore').decode().lower()).strip('-') or 'produit'
                            form['slug']=slug+'-'+form['id'][:8]
                        if not form.get('sku','').strip(): form['sku']='AV-'+form['id'][:8].upper()
                        form['stock_quantity']=form.get('stock_quantity','').strip() or '0'
                    values=[]
                    for _,name,kind,required,_,_ in columns:
                        raw=form[name].strip()
                        allow_empty=table=='product' and name=='description' and form.get('simple_product')=='1'
                        if required and not raw and not allow_empty: raise ValueError()
                        val='' if allow_empty and not raw else None if not raw else int(raw) if kind.upper()=='INTEGER' else raw
                        if kind.upper()=='DATE': datetime.date.fromisoformat(raw)
                        values.append(val)
                    if ids: query(db,f'UPDATE {table} SET '+','.join(n+'=?' for n in names)+' WHERE '+where,values+ids)
                    else: query(db,f'INSERT INTO {table} ('+','.join(names)+') VALUES ('+','.join('?' for _ in names)+')',values)
                    if photo_rows:
                        order=query(db,'SELECT coalesce(max(display_order),-1)+1 FROM product_image WHERE product_id=?',(form['id'],)).fetchone()[0]
                        for index,url in enumerate(photo_rows):
                            query(db,'INSERT INTO product_image (id,product_id,image_url,alt_text,display_order) VALUES (?,?,?,?,?)',(secrets.token_hex(12),form['id'],url,form['name'],order+index))
                else: return self.respond('Action à confirmer',400)
                db.commit()
                committed=True
                try:
                    refresh_storefront(force=True)
                except Exception:
                    return self.respond('La modification est enregistrée, mais la synchronisation a échoué. Rechargez puis réessayez après vérification du service.',503)
                destination='/?table='+table
                if table=='product':
                    category=form.get('category_id') or (dict(zip(names,row)).get('category_id','') if ids else '')
                    destination='/?'+urlencode(dict(table='product',category=category))
                elif table in ('product_image','product_specification') and form.get('product_id'):
                    destination='/edit?'+urlencode(dict(table='product',k_id=form['product_id']))
                self.respond('',303,destination)
        except Exception as error:
            if isinstance(error,(ValueError, KeyError,sqlite3.IntegrityError)) or (getattr(error,'sqlstate','') or '')[:2] in ('22','23'):
                message=str(error) if isinstance(error,ValueError) and str(error) else 'Vérifiez les champs, les doublons et les fiches liées.'
                return self.respond(ESC(message)+' <a href="/">Retour</a>',400)
            raise
        finally:
            if not committed:
                for path in created_files: path.unlink(missing_ok=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('command',choices=['init','create-admin','serve','demo-kitchen','import-photos','publish-photos','refine-photos'])
    parser.add_argument('--demo',action='store_true')
    args=parser.parse_args()
    if args.command=='refine-photos':
        from refine_photos import run
        run()
    elif args.command in ('import-photos','publish-photos'):
        from import_photos import run
        run(publish=args.command=='publish-photos')
    elif args.command=='serve':
        ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('DASHBOARD_PORT','8100'))),Dashboard).serve_forever()
    else:
        with database() as db:
            if args.command=='init':
                for path in SCHEMA+([ROOT/'database/demo.sql',ROOT/'database/demo_articles.sql',ROOT/'database/demo_offers.sql',ROOT/'database/demo_kitchen.sql'] if args.demo else []): script(db,path)
            elif args.command=='demo-kitchen':
                script(db, ROOT/'database/demo_kitchen.sql')
            else:
                email=input('E-mail administrateur : ').strip().lower()
                pwd=getpass.getpass('Mot de passe (12 caractères minimum) : ')
                if len(pwd)<12 or '@' not in email: raise SystemExit('Identifiants invalides')
                salt=secrets.token_hex(16)
                query(db,'INSERT INTO dashboard_user (id,email,password_hash) VALUES (?,?,?)',(secrets.token_hex(16),email,salt+':'+password_hash(pwd,salt)))
