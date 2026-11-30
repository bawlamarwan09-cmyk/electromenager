'use client';
import {useMemo,useRef,useState} from 'react';
import './seo-architecture.css';

type Node={id:string;path:string;label:string;type:string;cluster:string;title:string;description:string;h1:string;keyword:string;parent:string;canonical:string;indexable:boolean;inSitemap:boolean;source:string};
type Edge={source:string;target:string;anchor:string;kind:string;location:string};
type Suggestion={source:string;target:string;anchor:string;location:string;priority:string;reason:string};
type Initial={nodes:Node[];edges:Edge[];suggestions:Suggestion[];chromeLinks:{target:string;anchor:string;kind:string;location:string}[];unresolvedLinks:{source:string;target:string;anchor:string;location:string}[];indexable:boolean;siteUrl:string;sourceCommit:string;generatedAt:string;redirects:string[][]};
const fmt=(n:number)=>new Intl.NumberFormat('fr-MA').format(n);
const kindLabels:Record<string,string>={'navigation':'Navigation','footer':'Footer','fil d’Ariane':'Breadcrumb','carte':'Card / listing','logo':'Logo de marque','contextuel':'Contextuel','conversion':'CTA'};
const kindName=(kind:string)=>kindLabels[kind]||kind;

export default function SeoArchitectureDashboard({initial}:{initial:Initial}){
 const {nodes,edges,suggestions,chromeLinks,unresolvedLinks,siteUrl,indexable}=initial;
 const publicNodes=useMemo(()=>nodes.filter(n=>!['Redirection','Administration','Outil audit'].includes(n.type)),[nodes]);
 const byPath=useMemo(()=>new Map<string,Node>(nodes.map(n=>[n.path,n] as [string,Node])),[nodes]);
 const [mode,setMode]=useState<'current'|'recommended'>('current');
 const [tab,setTab]=useState('overview');
 const [focus,setFocus]=useState('/');
 const [selected,setSelected]=useState('/');
 const [query,setQuery]=useState('');
 const [kindFilter,setKindFilter]=useState('all');
 const [typeFilter,setTypeFilter]=useState('all');
 const [showChild,setShowChild]=useState(false);
 const [page,setPage]=useState(0);
 const [view,setView]=useState({x:0,y:0,scale:1});
 const svgRef=useRef<SVGSVGElement>(null);
 const drag=useRef<{x:number;y:number;vx:number;vy:number}|null>(null);

 const familyNodes=useMemo(()=>nodes.filter(n=>n.type==='Catégorie'),[nodes]);
 const globalResults=useMemo(()=>query?nodes.filter(n=>[n.path,n.label,n.title].join(' ').toLowerCase().includes(query.toLowerCase())).slice(0,8):[],[nodes,query]);
 const brandNodes=useMemo(()=>nodes.filter(n=>n.type==='Marque'),[nodes]);
 const groups=[
  {key:'overview',label:'Vue globale',focus:'/'},{key:'categories',label:'Catégories',focus:familyNodes[0]?.path||'/'},
  {key:'brands',label:'Marques',focus:brandNodes[0]?.path||'/'},{key:'pro',label:'Professionnels',focus:'/professionnels/'},
  {key:'local',label:'Local',focus:'/livraison-zones/'},{key:'guides',label:'Guides',focus:'/conseils/'},{key:'services',label:'Services',focus:'/livraison-installation/'}
 ];
 const focusNode=byPath.get(focus)||byPath.get('/');
 const related=useMemo(()=>{
  if(!focusNode)return [];
  const targets=new Set(edges.filter(e=>e.source===focusNode.path).map(e=>e.target));
  if(mode==='recommended')suggestions.filter(s=>s.source===focusNode.path).forEach(s=>targets.add(s.target));
  return [...targets].map(p=>byPath.get(p)).filter((n):n is Node=>n!==undefined&&n.path!==focusNode.path);
 },[focusNode,edges,suggestions,mode,byPath]);
 const matching=useMemo(()=>related.filter(n=>(!query||[n.path,n.label,n.title,n.type].join(' ').toLowerCase().includes(query.toLowerCase()))&&(typeFilter==='all'||n.type===typeFilter)),[related,query,typeFilter]);
 const pageSize=40,pageCount=Math.max(1,Math.ceil(matching.length/pageSize));
 const visibleChildren=matching.slice(page*pageSize,(page+1)*pageSize);
 const visiblePaths=new Set([focusNode?.path,...visibleChildren.map(n=>n.path)]);
 const activeExisting=useMemo(()=>edges.filter(e=>visiblePaths.has(e.source)&&visiblePaths.has(e.target)&&(!kindFilter||kindFilter==='all'||e.kind===kindFilter)&& (showChild||e.source===focusNode?.path||e.target===focusNode?.path)),[edges,visiblePaths,kindFilter,showChild,focusNode]);
 const activeRecommended=useMemo(()=>mode==='recommended'?suggestions.filter(s=>visiblePaths.has(s.source)&&visiblePaths.has(s.target)&& (showChild||s.source===focusNode?.path||s.target===focusNode?.path)):[],[mode,suggestions,visiblePaths,showChild]);
 const positions=useMemo(()=>{
  const map=new Map<string,{x:number;y:number}>();
  if(!focusNode)return map;
  map.set(focusNode.path,{x:600,y:370});
  const total=visibleChildren.length;
  visibleChildren.forEach((n,i)=>{
   const ring=Math.floor(i/16),slot=i%16,ringCount=Math.min(16,total-ring*16);
   const angle=(Math.PI*2*slot/ringCount)-Math.PI/2;
   const rx=200+ring*110,ry=150+ring*110;
   map.set(n.path,{x:600+Math.cos(angle)*rx,y:370+Math.sin(angle)*ry});
  });
  return map;
 },[focusNode,visibleChildren]);
 const renderedEdges=useMemo(()=>{
  const pairExists=(a:string,b:string)=>edges.some(e=>e.source===b&&e.target===a);
  const dedupe=new Set<string>();
  return activeExisting.filter(e=>{const k=e.source+'|'+e.target;if(dedupe.has(k))return false;dedupe.add(k);return true;}).map(e=>({source:e.source,target:e.target,kind:e.kind,recommended:false,reciprocal:pairExists(e.source,e.target)})).concat(activeRecommended.map(e=>({source:e.source,target:e.target,kind:'recommended',recommended:true,reciprocal:false})));
 },[activeExisting,activeRecommended,edges]);
 const depths=useMemo(()=>{
  const dist=new Map<string,number>([['/',0]]),queue=['/'];
  const adjacency=new Map<string,string[]>();
  for(const e of edges){const a=adjacency.get(e.source)||[];a.push(e.target);adjacency.set(e.source,a)}
  // A page can reach the common header/footer destinations while already on any route.
  for(const n of publicNodes){const a=adjacency.get(n.path)||[];for(const c of chromeLinks)a.push(c.target);adjacency.set(n.path,a)}
  while(queue.length){const at=queue.shift()!;for(const next of adjacency.get(at)||[])if(!dist.has(next)){dist.set(next,(dist.get(at)||0)+1);queue.push(next)}}
  return dist;
 },[edges,publicNodes,chromeLinks]);
 const incoming=(path:string)=>{
  const rows=edges.filter(e=>e.target===path);
  const shell=chromeLinks.filter(e=>e.target===path);
  return {rows,shell};
 };
 const outgoing=(path:string)=>{
  const rows=edges.filter(e=>e.source===path);
  const shell=path==='/'?[]:chromeLinks;
  return {rows,shell};
 };
 const inDegree=(path:string)=>new Set(edges.filter(e=>e.target===path).map(e=>e.source)).size+ (chromeLinks.some(e=>e.target===path)?1:0);
 const canonicalDuplicates=useMemo(()=>{
  const eligible=publicNodes.filter(n=>n.inSitemap);
  const result:{type:string;value:string;pages:Node[]}[]=[];
  for(const field of ['title','h1'] as const){
   const map=new Map<string,Node[]>();
   eligible.filter(n=>n[field]&&n[field]!=='—').forEach(n=>map.set(n[field], [...(map.get(n[field])||[]),n]));
   for(const [value,pages] of map)if(pages.length>1)result.push({type:field==='title'?'Title dupliqué':'H1 dupliqué',value,pages});
  }
  return result;
 },[publicNodes]);
 const orphanPages=publicNodes.filter(n=>n.inSitemap&&!edges.some(e=>e.target===n.path)&&!chromeLinks.some(e=>e.target===n.path));
 const underlinked=publicNodes.filter(n=>n.inSitemap&&inDegree(n.path)<=1&&!orphanPages.includes(n));
 const deepPages=publicNodes.filter(n=>n.inSitemap&&depths.has(n.path)&&(depths.get(n.path) as number)>3);
 const nonIndexable=publicNodes.filter(n=>!n.indexable);
 const linkCount=edges.length+chromeLinks.length*Math.max(0,publicNodes.length-1);
 const clusterCount=new Set(publicNodes.map(n=>n.cluster)).size;
 const selectedNode=byPath.get(selected)||focusNode;
 const selectedIncoming=selectedNode?incoming(selectedNode.path):{rows:[],shell:[]};
 const selectedOutgoing=selectedNode?outgoing(selectedNode.path):{rows:[],shell:[]};
 const selectedSuggestions=suggestions.filter(s=>s.source===selectedNode?.path||s.target===selectedNode?.path);
 const issueEdges=unresolvedLinks;
 const seoNodes=publicNodes.filter(n=>n.inSitemap);
 const navigationTypes=[...new Set(edges.map(e=>e.kind))].sort();
 const toFocus=(path:string,tabKey?:string)=>{setFocus(path);setSelected(path);setPage(0);if(tabKey)setTab(tabKey)};
 const switchTab=(key:string)=>{setTab(key);const group=groups.find(g=>g.key===key);if(key==='categories')toFocus(familyNodes[0]?.path||'/',key);else if(key==='brands')toFocus(brandNodes[0]?.path||'/',key);else if(group)toFocus(group.focus,key)};
 const color=(e:{recommended:boolean;reciprocal:boolean})=>e.recommended?'#d94f45':e.reciprocal?'#24976f':'#e2a142';
 const zoom=(factor:number)=>setView(v=>({...v,scale:Math.min(2.2,Math.max(.45,v.scale*factor))}));
 const point=(path:string)=>positions.get(path)||{x:600,y:370};
 const linkLine=(source:string,target:string,key:string,recommended=false,reciprocal=false)=>{
  const a=point(source),b=point(target),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const start={x:a.x+dx/Math.max(len,1)*72,y:a.y+dy/Math.max(len,1)*32},end={x:b.x-dx/Math.max(len,1)*80,y:b.y-dy/Math.max(len,1)*38};
  const col=color({recommended,reciprocal});
  return <line key={key} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={col} strokeWidth={recommended?2.5:1.6} strokeDasharray={recommended?'7 6':undefined} markerEnd={recommended?'url(#arrow-red)':reciprocal?'url(#arrow-green)':'url(#arrow-orange)'} opacity=".86"/>;
 };
 const nodeButton=(n:Node,center=false)=>{
  const p=point(n.path),active=selected===n.path;
  return <g key={n.path} role="button" tabIndex={0} aria-label={'Sélectionner '+n.label+' '+n.path} onClick={()=>setSelected(n.path)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(n.path)}}} className={'map-node '+(center?'map-node-center ':'')+(active?'is-selected':'')}>
   <rect x={p.x-79} y={p.y-33} width="158" height="66" rx="13" fill={center?'#122a35':'#fff'} stroke={active?'#efaa39':center?'#183e4c':'#d7e0e2'} strokeWidth={active?3:1.4}/>
   <text x={p.x} y={p.y-5} textAnchor="middle" className="map-node-label" fill={center?'#fff':'#19313d'}>{n.label.length>23?n.label.slice(0,21)+'…':n.label}</text>
   <text x={p.x} y={p.y+15} textAnchor="middle" className="map-node-path" fill={center?'#b9c8ce':'#73828a'}>{n.path.length>28?'…'+n.path.slice(-26):n.path}</text>
   <circle cx={p.x+66} cy={p.y-22} r="4.5" fill={n.indexable?'#279a72':'#a6b0b4'}/>
  </g>;
 };
 return <div className="seo-map-shell">
  <header className="seo-map-header"><div><a href="/" className="back-site">← Retour au site</a><p className="eyebrow">AUDIT TECHNIQUE · SOURCE CODE</p><h1>Architecture SEO & maillage interne</h1><p className="map-subtitle">Cartographie du dépôt GitHub main. L’indexation réelle et les données Search Console restent à vérifier hors du code.</p></div><div className="audit-stamp"><span>Référence</span><strong>GitHub main · {initial.sourceCommit.slice(0,7)}</strong><small>Généré le {new Date(initial.generatedAt).toLocaleDateString('fr-MA')}</small></div></header>

  <section className="seo-kpis">
   <article><span>Routes générées</span><strong>{fmt(publicNodes.length)}</strong><small>{fmt(seoNodes.length)} URLs dans le sitemap du code</small></article>
   <article><span>Clusters</span><strong>{fmt(clusterCount)}</strong><small>Groupes calculés par type de page</small></article>
   <article><span>Liens internes</span><strong>{fmt(linkCount)}</strong><small>Occurrences page + chrome global estimées</small></article>
   <article><span>Pages orphelines</span><strong>{fmt(orphanPages.length)}</strong><small>Sans lien explicite détecté dans les templates inspectés</small></article>
   <article><span>Pages à renforcer</span><strong>{fmt(underlinked.length)}</strong><small>≤ 1 source de page distincte</small></article>
   <article><span>Liens internes cassés</span><strong>{fmt(issueEdges.length)}</strong><small>Destination absente des routes modélisées</small></article>
   <article><span>Profondeur &gt; 3 clics</span><strong>{fmt(deepPages.length)}</strong><small>Calcul BFS depuis la homepage</small></article>
   <article><span>Non indexables</span><strong>{fmt(nonIndexable.length)}</strong><small>{indexable?'Règles noindex route':'Configuration effective noindex (voir note)'}</small></article>
   <article><span>Cannibalisation potentielle</span><strong>{fmt(canonicalDuplicates.length)}</strong><small>Doublons exacts de title/H1 seulement</small></article>
  </section>

  <section className="audit-note"><strong>Portée & limites</strong><span>Les routes dynamiques sont générées depuis le catalogue et les tableaux du dépôt. Les liens de chrome commun sont comptés comme occurrences estimées sur les routes rendues. Les ancres JS de filtres et les liens externes ne sont pas traités comme liens HTML. « Cannibalisation » ne couvre ici que les doublons exacts title/H1 ; aucune donnée Search Console n’a été utilisée.</span></section>

  <section className="map-toolbar">
   <div className="mode-switch" role="tablist" aria-label="Version de l’architecture"><button className={mode==='current'?'active':''} onClick={()=>{setMode('current');setPage(0)}}>Current Architecture</button><button className={mode==='recommended'?'active':''} onClick={()=>{setMode('recommended');setPage(0)}}>Recommended Architecture</button></div>
   <div className="map-tools"><div className="search-wrap"><label className="search-input">⌕ <input value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} placeholder="Rechercher une URL ou une page"/></label>{!!query&&<div className="search-results">{globalResults.map(n=><button key={n.path} onClick={()=>{setFocus(n.path);setSelected(n.path);setTab('overview');setQuery('');setPage(0)}}><strong>{n.label}</strong><small>{n.path}</small></button>)}{!globalResults.length&&<span>Aucune route trouvée</span>}</div>}</div><select value={typeFilter} onChange={e=>{setTypeFilter(e.target.value);setPage(0)}} aria-label="Filtrer par type"><option value="all">Tous les types</option>{[...new Set(nodes.map(n=>n.type))].sort().map(t=><option key={t}>{t}</option>)}</select><select value={kindFilter} onChange={e=>setKindFilter(e.target.value)} aria-label="Filtrer les liens"><option value="all">Tous les liens</option>{navigationTypes.map(t=><option key={t}>{t}</option>)}</select></div>
  </section>
  <nav className="cluster-tabs" aria-label="Clusters"><div>{groups.map(g=><button key={g.key} className={tab===g.key?'selected':''} onClick={()=>switchTab(g.key)}>{g.label}</button>)}</div>
   {tab==='categories'&&<select value={focus} onChange={e=>toFocus(e.target.value,'categories')} aria-label="Choisir une catégorie">{familyNodes.map(n=><option value={n.path} key={n.path}>{n.label}</option>)}</select>}
   {tab==='brands'&&<select value={focus} onChange={e=>toFocus(e.target.value,'brands')} aria-label="Choisir une marque">{brandNodes.map(n=><option value={n.path} key={n.path}>{n.label}</option>)}</select>}
  </nav>
  <section className="workspace">
   <div className="graph-panel">
    <div className="graph-topline"><div><strong>{focusNode?.label||'Cluster'}</strong><span>{focusNode?.path}</span><small>{matching.length} pages autour · page {Math.min(page+1,pageCount)} / {pageCount}</small></div><div className="graph-actions"><label className="toggle"><input type="checkbox" checked={showChild} onChange={e=>setShowChild(e.target.checked)}/><span>Liens entre enfants</span></label><button onClick={()=>zoom(1.2)} aria-label="Zoom avant">＋</button><button onClick={()=>zoom(.84)} aria-label="Zoom arrière">−</button><button onClick={()=>setView({x:0,y:0,scale:1})}>Réinitialiser</button></div></div>
    <div className="graph-frame"><svg ref={svgRef} viewBox="0 0 1200 740" role="img" aria-label={'Carte de liens pour '+(focusNode?.label||'le cluster')} onWheel={e=>{e.preventDefault();zoom(e.deltaY<0?1.08:.92)}} onPointerDown={e=>{if((e.target as Element).tagName==='svg'||(e.target as Element).classList.contains('graph-bg')){drag.current={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};(e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId)}}} onPointerMove={e=>{if(drag.current)setView(v=>({...v,x:drag.current!.vx+(e.clientX-drag.current!.x),y:drag.current!.vy+(e.clientY-drag.current!.y)}))}} onPointerUp={()=>{drag.current=null}}>
     <rect className="graph-bg" x="0" y="0" width="1200" height="740" fill="#fbfcfa"/>
     <g transform={'translate('+view.x+' '+view.y+') scale('+view.scale+')'}>
      <defs><marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#d94f45"/></marker><marker id="arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#24976f"/></marker><marker id="arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#e2a142"/></marker></defs>
      {renderedEdges.map(e=>linkLine(e.source,e.target,e.source+e.target+e.kind,e.recommended,e.reciprocal))}
      {focusNode&&nodeButton(focusNode,true)}{visibleChildren.map(n=>nodeButton(n))}
     </g>
    </svg></div>
    <div className="graph-footer"><div className="legend"><span><i className="green"/>Réciproque existant</span><span><i className="orange"/>Sens unique existant</span><span><i className="red"/>Recommandation</span><span><i className="gray"/>Planifié non créé : aucune source de planification trouvée</span></div><div className="pager"><button disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))}>Précédent</button><button disabled={page+1>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount-1,p+1))}>Suivant</button></div></div>
   </div>
   <aside className="inspector">
    <div className="inspector-heading"><div><span className="eyebrow">PAGE INSPECTOR</span><h2>{selectedNode?.label||'Sélectionner une page'}</h2></div><span className={'status-dot '+(selectedNode?.indexable?'good':'muted')}>{selectedNode?.indexable?'Indexable selon le code':'Noindex / exclue'}</span></div>
    {selectedNode&&<><a href={selectedNode.path} className="inspector-url" target="_blank" rel="noreferrer">{selectedNode.path} ↗</a>
     <dl className="page-facts"><dt>Type</dt><dd>{selectedNode.type}</dd><dt>Title</dt><dd>{selectedNode.title||'Non déclaré explicitement'}</dd><dt>Meta description</dt><dd>{selectedNode.description||'Non déclarée explicitement'}</dd><dt>H1</dt><dd>{selectedNode.h1||'Non identifiable dans le code inspecté'}</dd><dt>Mot-clé principal (inférence)</dt><dd>{selectedNode.keyword||'Non identifiable; proposition déduite du H1/title'}</dd><dt>Page mère</dt><dd><button className="text-link" onClick={()=>setSelected(selectedNode.parent)}>{selectedNode.parent||'—'}</button></dd><dt>Profondeur</dt><dd>{depths.has(selectedNode.path)?depths.get(selectedNode.path)+' clic(s)': 'Non atteignable via les liens modélisés'}</dd><dt>Sitemap</dt><dd>{selectedNode.inSitemap?'Oui':'Non'}</dd><dt>Canonical</dt><dd>{selectedNode.canonical===selectedNode.path?'Self canonical':selectedNode.canonical}</dd><dt>Fichier</dt><dd>{selectedNode.source}</dd></dl>
     {selectedNode.path==='/machines-a-cafe/'&&<section className="faq-inspector"><h3>FAQ intégrée à cette page</h3><ul><li>Quelle machine à café KOLN possède un broyeur intégré ?</li><li>Quel volume de réservoir choisir pour une machine à café ?</li><li>Où consulter le prix d’une machine à café au Maroc ?</li></ul><small>Questions et réponses trouvées dans le composant de la catégorie, sans URL FAQ dédiée.</small></section>}
     <div className="link-lists"><section><h3>Liens entrants · {selectedIncoming.rows.length+(selectedIncoming.shell.length?publicNodes.length:0)}</h3>{selectedIncoming.rows.slice(0,12).map((e,i)=><p key={i}><button onClick={()=>setSelected(e.source)}>{byPath.get(e.source)?.label||e.source}</button><small>« {e.anchor} » · {kindName(e.kind)} · {e.location}</small></p>)}{selectedIncoming.shell.map((e,i)=><p key={'s'+i}><span>{e.location} ({publicNodes.length} pages)</span><small>« {e.anchor} » · {kindName(e.kind)}</small></p>)}{selectedIncoming.rows.length>12&&<p className="empty-state">+ {selectedIncoming.rows.length-12} autres liens entrants.</p>}{!selectedIncoming.rows.length&&!selectedIncoming.shell.length&&<p className="empty-state">Aucun lien entrant trouvé dans les liens modélisés.</p>}</section>
      <section><h3>Liens sortants · {selectedOutgoing.rows.length+selectedOutgoing.shell.length}</h3>{selectedOutgoing.rows.slice(0,12).map((e,i)=><p key={i}><button onClick={()=>setSelected(e.target)}>{byPath.get(e.target)?.label||e.target}</button><small>« {e.anchor} » · {kindName(e.kind)} · {e.location}</small></p>)}{selectedOutgoing.shell.slice(0,8).map((e,i)=><p key={'c'+i}><button onClick={()=>setSelected(e.target)}>{byPath.get(e.target)?.label||e.target}</button><small>« {e.anchor} » · {kindName(e.kind)} partagé</small></p>)}{selectedOutgoing.rows.length>12&&<p className="empty-state">+ {selectedOutgoing.rows.length-12} autres liens contextuels.</p>}{selectedOutgoing.shell.length>8&&<p className="empty-state">+ {selectedOutgoing.shell.length-8} liens de navigation/footer.</p>}</section></div>
      {!!selectedSuggestions.length&&<section className="missing-links"><h3>Liens recommandés</h3>{selectedSuggestions.map((s,i)=><article key={i}><b>{s.priority} · {s.source===selectedNode.path?'→ '+s.target:'Depuis '+s.source}</b><span>Ancre : « {s.anchor} »</span><span>Emplacement : {s.location}</span><p>{s.reason}</p></article>)}</section>}
    </>}
   </aside>
  </section>
  <section className="recommendations">
   <div className="recommendation-head"><div><span className="eyebrow">RECOMMANDATIONS DÉDUITES DU CODE</span><h2>Liens internes à envisager</h2><p>La vue recommandée ajoute seulement les liens jugés utiles entre pages existantes ; elle ne transforme pas chaque absence en erreur.</p></div><strong>{suggestions.length} propositions</strong></div>
   <div className="table-wrap"><table><thead><tr><th>Source</th><th>Destination</th><th>Anchor text</th><th>Emplacement</th><th>Priorité</th><th>Pourquoi</th></tr></thead><tbody>{suggestions.slice(0,80).map((s,i)=><tr key={i}><td><button onClick={()=>{toFocus(s.source,'categories')}}>{s.source}</button></td><td><button onClick={()=>setSelected(s.target)}>{s.target}</button></td><td>{s.anchor}</td><td>{s.location}</td><td><span className="priority">{s.priority}</span></td><td>{s.reason}</td></tr>)}</tbody></table>{suggestions.length>80&&<p>Affichage des 80 premières propositions. Utilisez les clusters pour parcourir toutes les pages.</p>}</div>
  </section>
  <section className="route-register"><details><summary>Inventaire complet des routes · {fmt(nodes.length)}</summary><div className="route-filter"><span>{fmt(seoNodes.length)} dans le sitemap · {fmt(nodes.length-publicNodes.length)} redirections ou alias techniques</span><a href="/sitemap.xml" target="_blank" rel="noreferrer">Ouvrir sitemap.xml ↗</a></div><div className="route-table"><table><thead><tr><th>URL</th><th>Type</th><th>Parent</th><th>Profondeur</th><th>Sitemap</th><th>Indexabilité code</th></tr></thead><tbody>{nodes.filter(n=>!query||[n.path,n.label,n.title].join(' ').toLowerCase().includes(query.toLowerCase())).map(n=><tr key={n.path}><td><button onClick={()=>setSelected(n.path)}>{n.path}</button></td><td>{n.type}</td><td>{n.parent}</td><td>{depths.has(n.path)?depths.get(n.path):'—'}</td><td>{n.inSitemap?'Oui':'Non'}</td><td>{n.indexable?'Indexable config':'Noindex / canonique / route technique'}</td></tr>)}</tbody></table></div></details></section>
  <footer className="dashboard-footnote"><span>URL analysée : {siteUrl}</span><span>Profondeur depuis / basée sur les patterns de liens codés, sans rendu complet des états interactifs.</span><span>Routes dynamiques non inspectables dans le code : aucune hypothèse ajoutée.</span></footer>
 </div>;
}
