import {getStorefront} from '@/lib/storefront-server';
import {productEligible,canonicalProductPath,productMeta,siteUrl,indexable} from '@/lib/seo';
import {buildComparison} from '@/lib/product-comparison';
import SeoArchitectureDashboard from '@/components/SeoArchitectureDashboard';

export const metadata={title:'Cartographie SEO · Aura Volt',robots:{index:false,follow:false}};

type PageNode={id:string;path:string;label:string;type:string;cluster:string;title:string;description:string;h1:string;keyword:string;parent:string;canonical:string;indexable:boolean;source:string;inSitemap:boolean};
type Edge={source:string;target:string;anchor:string;kind:string;location:string};
type Suggestion={source:string;target:string;anchor:string;location:string;priority:string;reason:string};

const serviceCities=[
 {slug:'sidi-bennour',name:'Sidi Bennour'},{slug:'el-jadida',name:'El Jadida'},{slug:'zemamra',name:'Zemamra'},{slug:'benguerir',name:'Benguerir'},
 {slug:'azemmour',name:'Azemmour'},{slug:'safi',name:'Safi'},{slug:'marrakech',name:'Marrakech'},{slug:'youssoufia',name:'Youssoufia'}
] as const;
const staticPages=[
 ['/','Électroménager pas cher au Maroc','Vous cherchez de l’électroménager pas cher au Maroc ? Comparez les catégories et les modèles Aura Volt selon votre budget. Prix et disponibilité à confirmer avant commande.'],
 ['/produits/','Catalogue électroménager au Maroc','Comparez les équipements Aura Volt par catégorie et marque. Consultez les caractéristiques disponibles et demandez un prix pour votre sélection.'],
 ['/gros-electromenager/','Gros électroménager pas cher au Maroc','Découvrez réfrigérateurs, lave-linge, congélateurs, cuisinières, fours, plaques et lave-vaisselle. Comparez les modèles selon votre budget ; prix et disponibilité à confirmer.'],
 ['/conseils/','Guides et conseils électroménager','Préparez votre achat : capacité, dimensions, installation et choix des équipements. Retrouvez les guides Aura Volt pour particuliers et professionnels.'],
 ['/contact/','Contacter Aura Volt pour votre projet','Préparez votre échange avec Aura Volt : références, quantités, ville et besoin professionnel ou particulier. Consultez les informations de contact disponibles.'],
 ['/demande-de-devis/','Devis électroménager pour particuliers et professionnels','Composez une demande de devis Aura Volt avec vos références, quantités et destination. Parcours pour revendeurs, hôtels, immobilier et particuliers.'],
 ['/notre-entreprise/','Aura Volt : savoir-faire familial depuis 1970','Découvrez Aura Volt et son activité électroménager pour les maisons, les revendeurs, les hôtels et les projets immobiliers au Maroc.'],
 ['/livraison-installation/','Livraison et installation de votre électroménager','Préparez la livraison : disponibilité, destination, accès et dimensions. Les conditions d’installation des projets immobiliers sont précisées sur devis.'],
 ['/livraison-sav/','Livraison, garantie et accompagnement après-vente','Retrouvez les démarches Aura Volt pour préparer une livraison, vérifier une garantie et organiser une demande de service après-vente.'],
 ['/garantie-sav/','Garantie et service après-vente électroménager','Vérifiez les conditions de garantie de votre référence et les documents nécessaires au SAV. La couverture dépend du produit et de son usage.'],
 ['/professionnels/','Fournisseur électroménager pour professionnels au Maroc','Aura Volt accompagne revendeurs, promoteurs immobiliers, hôtels et riads : sélection de références, quantités, livraison et proposition sur devis.'],
 ['/livraison-zones/','Électroménager : zones et préparation de livraison','Livraison à Sidi Bennour, El Jadida, Zemamra, Benguerir, Azemmour, Safi, Marrakech et Youssoufia : préparez votre destination et vos conditions d’accès.']
] as const;
const clean=(path:string)=>{const u=new URL(path,'https://audit.invalid');return u.pathname.endsWith('/')?u.pathname:u.pathname+'/'};
export default function Page(){
 const data=getStorefront();
 const families=data.families as Array<any>,products=data.products as Array<any>,articles=data.articles as Array<any>,brands=data.brands as Record<string,string>,universes=data.universes as Record<string,string>;
 const sitemapRouteList:string[]=[...staticPages.map(row=>row[0]),...serviceCities.map(city=>'/electromenager/'+city.slug+'/'),...families.map(f=>'/'+f.slug+'/'),...Object.keys(universes).filter(u=>u!=='gros').map(u=>'/produits/univers/'+u+'/'),...articles.map(a=>'/conseils/'+a.slug+'/'),...['revendeurs','promoteurs-immobiliers','hotels-riads'].map(s=>'/professionnels/'+s+'/')];
 for(const brand of [...new Set(products.map((p:any)=>p.brand))])if(brand!=='marque-a-confirmer'){sitemapRouteList.push('/marques/'+brand+'/');for(const f of families)if(products.filter((p:any)=>p.brand===brand&&p.family===f.slug).length>1)sitemapRouteList.push('/marques/'+brand+'/'+f.slug+'/')}
 for(const product of products){const path='/produits/'+product.slug+'/';if(productEligible(product)&&canonicalProductPath(path)===path)sitemapRouteList.push(path)}
 const sitemapPaths=new Set(sitemapRouteList.map(clean));
 const nodes:PageNode[]=[];const byPath=new Map<string,PageNode>();
 const add=(n:PageNode)=>{n.path=clean(n.path);n.canonical=clean(n.canonical||n.path);n.inSitemap=sitemapPaths.has(n.path);if(!byPath.has(n.path)){nodes.push(n);byPath.set(n.path,n)}};
 const base=(path:string,label:string,type:string,cluster:string,title:string,description:string,h1:string,keyword:string,parent:string,indexableValue:boolean,canonical:string,source:string)=>({id:clean(path),path:clean(path),label,type,cluster,title,description,h1,keyword,parent:clean(parent),canonical:clean(canonical),indexable:indexableValue,source,inSitemap:false});
 const staticH1:Record<string,string>={'/':'L’électroménager pour vos maisons et vos projets.','/produits/':'Nos produits','/gros-electromenager/':'Gros électroménager au Maroc','/conseils/':'Mieux choisir. Mieux vivre avec.','/contact/':'Parlons de votre projet.','/demande-de-devis/':'Demander un catalogue ou un devis','/notre-entreprise/':'Des équipements. Et surtout, du lien.','/livraison-installation/':'Livraison et installation','/livraison-sav/':'Du choix au service après-vente.','/garantie-sav/':'Garantie et service après-vente','/professionnels/':'Un partenaire pour vos projets d’équipement.','/livraison-zones/':'Préparer votre livraison d’électroménager'};
 const staticTypes:Record<string,string>={'/':'Homepage','/produits/':'Catalogue','/gros-electromenager/':'Pillar page','/conseils/':'Hub de guides','/contact/':'Contact','/demande-de-devis/':'Conversion','/notre-entreprise/':'Entreprise','/livraison-installation/':'Service','/livraison-sav/':'Service','/garantie-sav/':'Service','/professionnels/':'Hub professionnel','/livraison-zones/':'Hub local'};
 for(const [path,title,description] of staticPages){
  const type=staticTypes[path]||'Page institutionnelle';
  const cluster=path==='/produits/'||path==='/gros-electromenager/'?'Catalogue':path==='/conseils/'?'Guides':path==='/professionnels/'?'Professionnels':path==='/livraison-zones/'?'Local':'Services';
  add(base(path,path==='/'?'Accueil':title,type,cluster,title+' | Aura Volt',description,staticH1[path]||title,title.replace(/ au Maroc.*/i,'').replace(/Aura Volt.*/i,'').trim(),path==='/'?'/':cluster==='Catalogue'?'/produits/':cluster==='Guides'?'/conseils/':cluster==='Professionnels'?'/professionnels/':'/',indexable,path,'app'+(path==='/'?'/page.tsx':path+'page.tsx')));
 }
 for(const f of families){
  const path='/'+f.slug+'/',title=(f.slug==='machines-a-cafe'?'Machine à café au Maroc | Expresso KOLN | Aura Volt':f.name+' au Maroc')+' | Aura Volt';
  const description=f.slug==='machines-a-cafe'?'Comparez les machines à café expresso KOLN au Maroc : pression annoncée de 20 bars, réservoirs de 1,2 à 1,8 L et un modèle avec broyeur intégré. Consultez les fiches produits.':f.advice||'Découvrez notre sélection '+f.name.toLowerCase()+' : marques, caractéristiques disponibles et demandes de prix pour particuliers et professionnels.';
  add(base(path,f.name,'Catégorie','Catégories',title,description,f.slug==='machines-a-cafe'?'Machine à café au Maroc':f.name,f.name+' Maroc','/produits/',indexable,path,'app/[family]/page.tsx'));
 }
 for(const [key,name] of Object.entries(universes)){
  const path='/produits/univers/'+key+'/',isGross=key==='gros';
  add(base(path,name,'Univers','Catalogue',(isGross?'Gros électroménager pas cher au Maroc':name+' au Maroc')+' | Aura Volt','Page univers de '+name+'.',isGross?'':' '+name,name+' Maroc',isGross?'/gros-electromenager/':'/produits/',isGross?false:indexable,isGross?'/gros-electromenager/':path,'app/produits/univers/[univers]/page.tsx'));
 }
 for(const a of articles){
  const path='/conseils/'+a.slug+'/';
  add(base(path,a.title,'Guide','Guides',a.title+' | Aura Volt',a.intro,a.title,a.title.replace(/[?!.].*$/,''),'/conseils/',indexable,path,'app/conseils/[slug]/page.tsx'));
 }
 for(const city of serviceCities){
  const path='/electromenager/'+city.slug+'/',title='Électroménager à '+city.name+' | Aura Volt';
  add(base(path,'Électroménager à '+city.name,'Page locale','Local',title+' | Aura Volt','Découvrez les catégories d’électroménager Aura Volt à '+city.name+'. Comparez les modèles, puis vérifiez le prix, le stock et le délai selon votre adresse.','Électroménager à '+city.name,'Électroménager '+city.name,'/livraison-zones/',indexable,path,'app/electromenager/[city]/page.tsx'));
 }
 for(const segment of ['revendeurs','promoteurs-immobiliers','hotels-riads']){
  const label=segment==='revendeurs'?'Revendeurs & magasins':segment==='promoteurs-immobiliers'?'Promoteurs immobiliers':'Hôtels & riads',path='/professionnels/'+segment+'/';
  const intros:Record<string,string>={'revendeurs':'Développez votre sélection en électroménager avec une offre construite autour de votre clientèle.','promoteurs-immobiliers':'Un programme immobilier, plusieurs typologies de logements : préparons les équipements en tenant compte de chaque espace.','hotels-riads':'Équipez les chambres, les kitchenettes et les espaces de votre établissement selon les usages réels de vos équipes et de vos hôtes.'};const h1s:Record<string,string>={'revendeurs':'Le bon assortiment. Pour votre magasin.','promoteurs-immobiliers':'Des logements pensés. Des équipements cohérents.','hotels-riads':'Le confort de vos hôtes. Le sens du détail.'};
  add(base(path,label,'Service professionnel','Professionnels',label+' : électroménager au Maroc | Aura Volt',intros[segment],h1s[segment],'électroménager '+label.toLowerCase(),'/professionnels/',indexable,path,'app/professionnels/[segment]/page.tsx'));
 }
 const brandFamilyPairs=new Set<string>();
 for(const p of products){
  const f=families.find((x:any)=>x.slug===p.family),path='/produits/'+p.slug+'/',meta=productMeta(p),canonical=canonicalProductPath(path);
  add(base(path,p.name,'Produit','Produits',String(meta.title||p.name)+' | Aura Volt',String(meta.description||''),p.name,[brands[p.brand],p.category,p.name].filter(Boolean).join(' '),f?'/'+f.slug+'/':'/produits/',productEligible(p),canonical,'app/produits/[slug]/page.tsx'));
  if(p.brand&&p.brand!=='marque-a-confirmer')brandFamilyPairs.add(p.brand+'|'+p.family);
 }
 for(const [brandKey,brandName] of Object.entries(brands)){
  if(brandKey==='marque-a-confirmer')continue;
  const path='/marques/'+brandKey+'/',items=products.filter((p:any)=>p.brand===brandKey);
  if(!items.length)continue;
  add(base(path,brandName,'Marque','Marques',brandName+' · Électroménager au Maroc | Aura Volt','Explorez les équipements '+brandName+' par catégorie. Consultez les références disponibles chez Aura Volt et préparez votre demande de prix.',brandName,brandName+' électroménager','/produits/',indexable,path,'app/marques/[brand]/page.tsx'));
 }
 for(const pair of brandFamilyPairs){
  const [brandKey,fslug]=pair.split('|'),f=families.find((x:any)=>x.slug===fslug),brandName=brands[brandKey],items=products.filter((p:any)=>p.brand===brandKey&&p.family===fslug);
  if(!f||!brandName)continue;
  const path='/marques/'+brandKey+'/'+fslug+'/',canIndex=brandKey!=='marque-a-confirmer'&&items.length>1;
  add(base(path,(f as any).name+' '+brandName,'Marque × catégorie','Marques',f.name+' '+brandName+' au Maroc | Aura Volt','Comparez la sélection '+f.name.toLowerCase()+' '+brandName+'.',f.name+' '+brandName,f.name+' '+brandName,'/marques/'+brandKey+'/',indexable&&canIndex,path,'app/marques/[brand]/[family]/page.tsx'));
 }
 for(const p of products){
  const path='/produits/'+p.slug+'/',family=families.find((x:any)=>x.slug===p.family);
  if(!family)continue;
  // category and product links are rendered by the family grid; breadcrumbs and the product details link back to the category.
 }
 // Redirecting compatibility routes exist in source but are excluded from the sitemap and SEO page totals.
 add(base('/dashboard/','Tableau de bord','Administration','Routes techniques','Titre hérité du layout (non personnalisé)','Description héritée du layout','H1 non inspecté','—','/',indexable,'/dashboard/','app/dashboard/page.tsx'));
 add(base('/seo-architecture/','Cartographie SEO','Outil audit','Routes techniques','Cartographie SEO · Aura Volt | Aura Volt','Interface interne de cartographie des routes et liens du site.','Architecture SEO & maillage interne','—','/',false,'/seo-architecture/','app/seo-architecture/page.tsx'));
 for(const [path,to] of [['/conseils/capacite-lave-linge/','/conseils/choisir-capacite-lave-linge/'],['/professionnels/hotels/','/professionnels/hotels-riads/'],['/professionnels/promoteurs/','/professionnels/promoteurs-immobiliers/']]){
  add(base(path,'Alias technique','Redirection','Routes techniques','Redirection vers '+to,'Alias code source, redirigé côté serveur.','—','—',to,false,to,'app route redirect'));
 }
 const grossPath='/produits/univers/gros/';
 const root=byPath.get('/');if(root)root.source='app/page.tsx + components/HomeCatalogue.tsx';
 const edges:Edge[]=[];const edgeSeen=new Set<string>();const unresolvedLinks:{source:string;target:string;anchor:string;location:string}[]=[];const unresolvedSeen=new Set<string>();
 const link=(source:string,target:string,anchor:string,kind:string,location:string)=>{source=clean(source);target=clean(target);if(!byPath.has(source)||!byPath.has(target)){const brokenKey=source+'|'+target;if(byPath.has(source)&&!byPath.has(target)&&!unresolvedSeen.has(brokenKey)){unresolvedSeen.add(brokenKey);unresolvedLinks.push({source,target,anchor,location})}return;}const key=[source,target,anchor,kind,location].join('|');if(!edgeSeen.has(key)){edgeSeen.add(key);edges.push({source,target,anchor,kind,location})}};
 const familyProducts=(slug:string)=>products.filter((p:any)=>p.family===slug);const familyPageProducts=(f:any)=>products.filter((p:any)=>p.category===f.name);
 const knownBrandKeys=new Set(Object.keys(brands));
 // Shared header and footer templates are counted separately from page-specific links.
 const chrome=[
  ...[['/','Aura Volt accueil','navigation'],['/','Aura Volt','footer'],['/produits/','Nos produits','navigation'],['/professionnels/','Professionnels','navigation'],['/conseils/','Nos conseils','navigation'],['/notre-entreprise/','Notre entreprise','navigation'],['/demande-de-devis/','Demander un devis','navigation']] as string[][],
  ...families.map((f:any)=>['/'+f.slug+'/',f.name,'footer']),
  ...[['/professionnels/revendeurs/','Revendeurs & magasins','footer'],['/professionnels/promoteurs-immobiliers/','Promoteurs immobiliers','footer'],['/professionnels/hotels-riads/','Hôtels & riads','footer'],['/demande-de-devis/','Demander un devis','footer'],['/notre-entreprise/','Notre entreprise','footer'],['/conseils/','Les conseils Aura Volt','footer'],['/livraison-zones/','Livraison et installation','footer'],['/garantie-sav/','Garantie et SAV','footer'],['/contact/','Coordonnées et visite','footer']] as string[][]
 ];
 // Homepage body links and catalogue cards.
 for(const [target,anchor,kind] of chrome)link('/',target,anchor,kind,kind==='footer'?'Pied de page':'En-tête commun');
 link('/','/gros-electromenager/','Gros électroménager','contextuel','Accueil · catégories');
 link('/','/produits/','Tout le catalogue','contextuel','Accueil · catégories');
 link('/','/professionnels/','Parler de mon projet professionnel','contextuel','Accueil · section professionnels');
 for(const s of ['revendeurs','promoteurs-immobiliers','hotels-riads'])link('/','/professionnels/'+s+'/',s==='revendeurs'?'Revendeurs & magasins':s==='promoteurs-immobiliers'?'Promoteurs immobiliers':'Hôtels & riads','carte','Accueil · offres professionnelles');
 for(const slug of ['choisir-capacite-lave-linge','choisir-refrigerateur'])link('/','/conseils/'+slug+'/','Lire le conseil','carte','Accueil · guides');
 link('/','/contact/','Parlons de votre besoin','contextuel','Accueil · bandeau contact');
 for(const f of families.filter((x:any)=>familyProducts(x.slug).length>=5)){link('/','/'+f.slug+'/',f.name,'carte','Accueil · catégories');for(const p of familyProducts(f.slug))link('/','/produits/'+p.slug+'/',p.name,'carte','Accueil · étagère '+f.name);}
 for(const p of products.filter((x:any)=>x.discount>0&&x.price!==null))link('/','/produits/'+p.slug+'/',p.name,'carte','Accueil · offres du moment');
 if(familyProducts('televiseurs').length>=5)for(const brandKey of ['venezia','techvision','elexia','kenz','goldenstar','ariston','hisense','lg','siera','roch','regal','bonomi','junkers-bosch'])if(knownBrandKeys.has(brandKey))link('/','/marques/'+brandKey+'/',brands[brandKey],'logo','Accueil · logos marques');
 // Catalogue route product cards (filters are interactive controls, not category links).
 for(const p of products)link('/produits/','/produits/'+p.slug+'/',p.name,'carte','Catalogue · résultat produit');
 // Category pages: breadcrumb, catalogue, universe, product cards, guide and support links.
 for(const f of families){
  const source='/'+f.slug+'/',universe='/produits/univers/'+f.univers+'/';
  link(source,'/produits/','Catalogue','fil d’Ariane','Fil d’Ariane');
  link(source,universe,universes[f.univers]||f.univers,'fil d’Ariane','Fil d’Ariane');
  for(const p of familyPageProducts(f))link(source,'/produits/'+p.slug+'/',p.name,'carte','Grille de produits');
  if(f.guide)link(source,'/conseils/'+f.guide+'/','Consulter le guide de choix','contextuel','Conseils associés');
  link(source,'/demande-de-devis/','Demander un prix en quantité','contextuel','Bloc associé');
  link(source,'/livraison-installation/','Préparer la livraison','contextuel','Bloc associé');
 }
 for(const [key] of Object.entries(universes))if(key!=='gros')for(const f of families.filter((x:any)=>x.univers===key))link('/produits/univers/'+key+'/','/'+f.slug+'/',f.name,'contextuel','Liste des familles');
 link(grossPath,'/gros-electromenager/','Découvrir le gros électroménager Aura Volt','contextuel','Page univers gros');
 for(const f of families.filter((x:any)=>x.univers==='gros'))link('/gros-electromenager/','/'+f.slug+'/',f.name,'carte','Cartes catégories');
 for(const p of products){
  const source='/produits/'+p.slug+'/',f=families.find((x:any)=>x.slug===p.family);
  if(f)link(source,'/'+f.slug+'/',f.name,'fil d’Ariane','Fil d’Ariane et fiche produit');
  if(p.brand&&p.brand!=='marque-a-confirmer'){
   link(source,'/marques/'+p.brand+'/',brands[p.brand]||p.brand,'contextuel','Marque du produit');
   link(source,'/marques/'+p.brand+'/'+p.family+'/',f?.name||p.category,'contextuel','Explorer la marque × catégorie');
  }
  link(source,'/livraison-installation/','Les modalités de livraison','contextuel','Fiche · livraison');
  link(source,'/garantie-sav/','Garantie et service après-vente','contextuel','Fiche · garantie');
  link(source,'/demande-de-devis/','Parlons de votre projet','conversion','Fiche · demande de prix');
  if(f?.guide)link(source,'/conseils/'+f.guide+'/','Consulter notre guide de choix','contextuel','Fiche · conseil');
  const related=products.filter((other:any)=>other.slug!==p.slug&&other.family===p.family).sort((a:any,b:any)=>Number(b.brand===p.brand)-Number(a.brand===p.brand));const seen=new Set<string>();const alternatives=related.filter((other:any)=>{const canonical=canonicalProductPath('/produits/'+other.slug+'/');if(seen.has(canonical))return false;seen.add(canonical);return true}).slice(0,4);for(const other of alternatives)link(source,'/produits/'+other.slug+'/',other.name,'carte','Fiche · « Découvrez aussi »');const comparison=buildComparison(p,related,productEligible);for(const other of comparison.items)link(source,'/produits/'+other.slug+'/',other.name,'contextuel','Tableau · comparer les caractéristiques');
 }
 for(const [brandKey] of Object.entries(brands)){
  const items=products.filter((p:any)=>p.brand===brandKey);if(!items.length)continue;
  const source='/marques/'+brandKey+'/';
  for(const p of items)link(source,'/produits/'+p.slug+'/',p.name,'carte','Grille de marque');
  for(const f of families.filter((x:any)=>items.some((p:any)=>p.family===x.slug)))link(source,'/marques/'+brandKey+'/'+f.slug,'Voir '+f.name+' · '+brands[brandKey],'contextuel','Liste catégories de marque');
 }
 for(const pair of brandFamilyPairs){
  const [b,fslug]=pair.split('|'),source='/marques/'+b+'/'+fslug+'/',f=families.find((x:any)=>x.slug===fslug);
  for(const p of products.filter((x:any)=>x.brand===b&&x.family===fslug))link(source,'/produits/'+p.slug+'/',p.name,'carte','Grille marque × catégorie');
  if(f)link(source,'/'+fslug+'/','Comparer toutes les marques de '+f.name.toLowerCase(),'contextuel','Liens associés');
  if(f?.guide)link(source,'/conseils/'+f.guide+'/','Guide de choix','contextuel','Liens associés');
  link(source,'/demande-de-devis/','Demander un devis','conversion','Liens associés');
 }
 for(const a of articles){
  const source='/conseils/'+a.slug+'/';
  for(const f of families.filter((x:any)=>x.guide===a.slug))link(source,'/'+f.slug+'/',f.name,'contextuel','Liens associés du guide');
  for(const p of products.filter((p:any)=>families.some((f:any)=>f.guide===a.slug&&p.family===f.name)).slice(0,2))link(source,'/produits/'+p.slug+'/',p.name,'contextuel','Produits du guide');
  link('/conseils/',source,a.title,'carte','Liste des conseils');
  const proSegment=({'Revendeurs':'revendeurs','Immobilier':'promoteurs-immobiliers','Hôtellerie':'hotels-riads'} as Record<string,string>)[a.category];if(proSegment)link(source,'/professionnels/'+proSegment+'/','Solutions pour votre activité','contextuel','Liens associés du guide');
  link(source,'/demande-de-devis/','Préparer une demande','conversion','Liens associés');
 }
 link('/conseils/','/conseils/choisir-capacite-lave-linge/','Quelle capacité choisir pour votre lave-linge ?','carte','Accueil conseils');
 for(const s of ['revendeurs','promoteurs-immobiliers','hotels-riads'])link('/professionnels/','/professionnels/'+s+'/',s,'carte','Cartes segments');
 const proFamilies:Record<string,string[]>={'promoteurs-immobiliers':['fours','plaques-de-cuisson','hottes'],'hotels-riads':['refrigerateurs','aspirateurs','plaques-de-cuisson']};
 for(const s of ['revendeurs','promoteurs-immobiliers','hotels-riads']){
  const source='/professionnels/'+s+'/',guide=s==='revendeurs'?'choisir-fournisseur-electromenager':s==='hotels-riads'?'equipement-chambres-hotel':'preparer-devis-projet-immobilier';
  link(source,'/produits/','Explorer le catalogue','contextuel','Contenu professionnel');
  link(source,'/conseils/'+guide+'/','Guide pour votre projet','contextuel','Liens associés');
  for(const slug of proFamilies[s]||families.map((f:any)=>f.slug))link(source,'/'+slug+'/',families.find((f:any)=>f.slug===slug)?.name||slug,'contextuel','Familles recommandées');
  link(source,'/garantie-sav/','Garantie et SAV','contextuel','Liens associés');
  link(source,'/livraison-installation/','Livraison et installation','contextuel','Liens associés');
  link(source,'/demande-de-devis/','Préparer mon projet','conversion','CTA professionnel');
 }
 for(const c of serviceCities){
  const source='/electromenager/'+c.slug+'/';
  link(source,'/','Accueil','fil d’Ariane','Fil d’Ariane');
  link(source,'/livraison-zones/','Zones de livraison','fil d’Ariane','Fil d’Ariane');
  for(const f of families.filter((x:any)=>familyProducts(x.slug).length>0))link(source,'/'+f.slug+'/',f.name+' à '+c.name,'contextuel','Liste des catégories locales');
  link(source,'/produits/','Voir tout le catalogue électroménager','contextuel','Contenu local');
  link(source,'/demande-de-devis/','Demander un prix à '+c.name,'conversion','CTA local');
  link(source,'/contact/','Contacter Aura Volt','contextuel','Liens associés');
 }
 for(const c of serviceCities){
  const target='/electromenager/'+c.slug+'/';
  link('/livraison-zones/',target,'Électroménager à '+c.name,'contextuel','Liste des villes');
  link('/livraison-zones/','/demande-de-devis/','Demander un prix','conversion','Liste des villes');
 }
 link('/livraison-zones/','/professionnels/revendeurs/','Préparer un approvisionnement de magasin','contextuel','Commandes professionnelles');
 link('/livraison-zones/','/professionnels/promoteurs-immobiliers/','Équipement d’un projet immobilier','contextuel','Installation');
 link('/livraison-zones/','/livraison-installation/','Modalités de livraison et installation','contextuel','Liens associés');
 link('/livraison-zones/','/garantie-sav/','Garantie et SAV','contextuel','Liens associés');
 link('/livraison-zones/','/produits/','Choisir vos équipements','contextuel','Liens associés');
 link('/contact/','/demande-de-devis/','Préparer une demande','conversion','Formulaire et contact');
 link('/notre-entreprise/','/contact/','Faire connaissance','conversion','Page entreprise');
 link('/garantie-sav/','/contact/','Contacter Aura Volt','contextuel','Liens associés');
 link('/garantie-sav/','/livraison-installation/','Livraison et installation','contextuel','Liens associés');
 link('/livraison-installation/','/demande-de-devis/','Poser ma question','conversion','CTA livraison');
 link('/livraison-sav/','/contact/','Poser ma question','conversion','CTA SAV');
 const incoming=new Map<string,number>();for(const e of edges)incoming.set(e.target,(incoming.get(e.target)||0)+1);
 // Recommended links are only those verifiable gaps between existing, indexable brand/category pages.
 const suggestions:Suggestion[]=[];
 for(const f of families){
  const targetFamily='/'+f.slug+'/';
  const brandsInFamily=[...new Set(familyProducts(f.slug).map((p:any)=>p.brand).filter((b:string)=>b&&b!=='marque-a-confirmer'))];
  for(const b of brandsInFamily){
   const target='/marques/'+b+'/'+f.slug+'/',sourceExists=byPath.has(target),already=edges.some(e=>e.source===targetFamily&&e.target===target);
   if(sourceExists&&!already){
    const count=familyProducts(f.slug).filter((p:any)=>p.brand===b).length;
    if(count>1)suggestions.push({source:targetFamily,target,anchor:f.name+' '+brands[b],location:'Page catégorie, près du filtre « Marque » ou avant la grille de modèles',priority:'Moyenne',reason:'La page marque × catégorie existe ('+count+' références) et peut être indexable ; le filtre actuel est un contrôle interactif sans lien HTML direct vers ce hub.'});
   }
  }
 }
 const chromeLinks=chrome.filter(([target])=>byPath.has(target)).map(([target,anchor,kind])=>({target,anchor,kind,location:kind==='footer'?'Pied de page commun':'En-tête commun'}));
 return <SeoArchitectureDashboard initial={{nodes,edges,suggestions,chromeLinks,unresolvedLinks,indexable,siteUrl,sourceCommit:'3b2d24c18395cab0c7877d90df3eefd502587616',generatedAt:new Date().toISOString(),redirects:[['/produits/univers/gros/','/gros-electromenager/'],['/conseils/capacite-lave-linge/','/conseils/choisir-capacite-lave-linge/'],['/professionnels/hotels/','/professionnels/hotels-riads/'],['/professionnels/promoteurs/','/professionnels/promoteurs-immobiliers/']]}}/>;
}
