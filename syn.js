/* ---------- Synapses: the learning graph ---------- */
const SYN_T=['yours','claude','thread','shared'];
const SYN_L={yours:'Your connections',claude:'Found by Claude',thread:'Brief threads',shared:'Shared ideas'};
const ZHEX={L:'#8cc8ff',R:'#ff7d9e',B:'#ffd98f'};
UI.syn={sel:null,types:new Set(SYN_T),view:'map',path:null,q:'',cache:null};
const GENERIC=new Set('people world history today time times also into across between such other first many much make made makes making well even often still work works used using uses like based part ways become became because while where there these those which whose within without among against during under over since until about would could should might really very just than then they them their this that with from have been being were when your what some more most into only also each every both either three years year being does doing done things thing called kind kinds lot lots good great best better large small long high low make example examples research question questions topic topics idea ideas look find show shows explain understand learn learned learning'.split(' '));
const kw=s=>new Set(norm(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>3&&!STOP.has(w)&&!GENERIC.has(w)).map(w=>/(ss|is|us)$/.test(w)?w:w.replace(/s$/,'')));
const summ=r=>str((r.card&&r.card.idea)||r.refl.learned||(r.pack&&r.pack.why)||r.topic.hook,240);
function sharedEdges(nodes){const docs=nodes.map(n=>{const r=n.r,p=r.pack||{};return kw([r.topic.title,r.topic.hook,(p.terms||[]).map(t=>t.term).join(' '),r.notes,...Object.values(r.refl),r.card?[r.card.idea,...(r.card.takeaways||[])].join(' '):''].join(' '))});
 const df={};docs.forEach(d=>d.forEach(w=>df[w]=(df[w]||0)+1));const n=nodes.length,maxdf=Math.max(2,Math.floor(n*.35)),idf=w=>Math.log(1+n/df[w]);
 const cand=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let sc=0;const sh=[];for(const w of docs[i])if(df[w]<=maxdf&&docs[j].has(w)){sc+=idf(w);sh.push(w)}if(sh.length>=2&&sc>=2.2)cand.push({a:nodes[i].id,b:nodes[j].id,sc,words:sh.sort((x,y)=>idf(y)-idf(x)).slice(0,3)})}
 cand.sort((x,y)=>y.sc-x.sc);const deg={},out=[];for(const c of cand){if((deg[c.a]||0)>=3||(deg[c.b]||0)>=3)continue;deg[c.a]=(deg[c.a]||0)+1;deg[c.b]=(deg[c.b]||0)+1;out.push(c)}return out}
function graphData(){const nodes=recs().filter(taken).map(r=>({id:r.id,r,cat:r.topic.cat,zone:ZONE[r.topic.cat]||'B',learnt:!!r.learntAt,conf:r.confidence||0}));const ids=new Set(nodes.map(x=>x.id)),E=new Map();
 const add=(a,b,type,why)=>{if(a===b||!ids.has(a)||!ids.has(b))return;const k=a<b?a+'|'+b:b+'|'+a;let e=E.get(k);if(!e){e={k,source:a<b?a:b,target:a<b?b:a,types:[],whys:[]};E.set(k,e)}if(!e.types.includes(type))e.types.push(type);if(why&&!e.whys.some(w=>w.why===why))e.whys.push({type,why})};
 for(const r of recs()){if(!taken(r))continue;for(const l of r.links||[])add(r.id,l.to,'yours',l.note);for(const x of r.synapses||[])add(r.id,x.to,'claude',x.why);for(const id of r.topic.related||[])add(r.id,id,'thread','Suggested as a related thread in the research brief.')}
 for(const x of sharedEdges(nodes))add(x.a,x.b,'shared','Shared ideas in your notes and briefs: '+x.words.join(', ')+'.');
 const zo={};nodes.forEach(x=>zo[x.id]=x.zone);
 const edges=[...E.values()].map(e=>Object.assign(e,{cross:(zo[e.source]==='L'&&zo[e.target]==='R')||(zo[e.source]==='R'&&zo[e.target]==='L')}));
 const order={yours:0,claude:1,thread:2,shared:3};edges.forEach(e=>e.whys.sort((a,b)=>order[a.type]-order[b.type]));return {nodes,edges}}
const eid=x=>typeof x==='object'?x.id:x;
const visEdges=d=>d.edges.filter(e=>e.types.some(t=>UI.syn.types.has(t))).map(e=>Object.assign(e,{type:SYN_T.find(t=>e.types.includes(t)&&UI.syn.types.has(t))}));
function trace(a,b){const vis=visEdges(UI.syn.cache),adj={};vis.forEach(e=>{const s=eid(e.source),t=eid(e.target);(adj[s]=adj[s]||[]).push([t,e]);(adj[t]=adj[t]||[]).push([s,e])});
 const prev={[a]:null},q=[a];while(q.length){const x=q.shift();if(x===b)break;for(const [y,e] of adj[x]||[])if(!(y in prev)){prev[y]=[x,e];q.push(y)}}
 if(!(b in prev))return [];const hops=[];let c=b;while(prev[c]){hops.unshift({from:prev[c][0],to:c,e:prev[c][1]});c=prev[c][0]}return hops}
const G={pos:{},zt:null,sim:null,nodeSel:null,linkSel:null,lblSel:null,hover:null,deg:{}};
const nrad=d=>5+(d.learnt?3:0)+d.conf*.7;
function mountGraph(){const box=$('#gbox');if(!box)return;const d3=window.d3;
 if(!d3){box.innerHTML='<p class="gnote">Loading the graph…</p>';libs.then(()=>{if(route()==='synapses'&&window.d3)render()});return}
 if(G.sim)G.sim.stop();const data=UI.syn.cache,W=box.clientWidth,H=box.clientHeight,vis=visEdges(data);G.vis=vis;
 G.deg={};vis.forEach(e=>{G.deg[eid(e.source)]=(G.deg[eid(e.source)]||0)+1;G.deg[eid(e.target)]=(G.deg[eid(e.target)]||0)+1});
 const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label','Map of your topics and the connections between them');
 const z=svg.append('g'),sil=z.append('g').attr('class','sil');
 [[.285,.47,.235,.43],[.715,.47,.235,.43]].forEach(([cx,cy,rx,ry])=>sil.append('ellipse').attr('cx',W*cx).attr('cy',H*cy).attr('rx',W*rx).attr('ry',H*ry));
 sil.append('ellipse').attr('cx',W*.5).attr('cy',H*.925).attr('rx',W*.15).attr('ry',H*.05);
 sil.append('line').attr('x1',W*.5).attr('x2',W*.5).attr('y1',H*.06).attr('y2',H*.86).attr('stroke-dasharray','3 6');
 [['Analytic',.07,'start'],['Bridge',.5,'middle'],['Expressive',.93,'end']].forEach(([t,x,a])=>sil.append('text').attr('x',W*x).attr('y',H*.04+10).attr('text-anchor',a).text(t));
 sil.append('text').attr('x',W*.5).attr('y',H*.995-4).attr('text-anchor','middle').attr('class','sm').text('front of the brain at the top');
 const lk=z.append('g'),nd=z.append('g'),lb=z.append('g');
 const nodes=data.nodes;nodes.forEach(n=>{const p=G.pos[n.id];if(p){n.x=p[0]*W;n.y=p[1]*H}else if(n.x==null){const t=TOP[n.cat]||[.5,.5],h=hashf(n.id);n.x=(t[0]+(h-.5)*.06)*W;n.y=(t[1]+(hashf(n.id+'y')-.5)*.06)*H}});
 G.linkSel=lk.selectAll('line').data(vis).join('line').attr('class',e=>'e e-'+e.type+(e.cross?' cross':''));
 G.nodeSel=nd.selectAll('g').data(nodes,d=>d.id).join('g').attr('class','n').attr('tabindex',0).attr('role','button').attr('aria-label',d=>d.r.topic.title);
 G.nodeSel.append('circle').attr('class','halo').attr('r',d=>nrad(d)+5).attr('stroke',d=>ZHEX[d.zone]).style('display',d=>d.learnt?null:'none');
 G.nodeSel.append('circle').attr('class','core').attr('r',nrad).attr('fill',d=>ZHEX[d.zone]);
 G.lblSel=lb.selectAll('text').data(nodes,d=>d.id).join('text').attr('class','lbl').attr('dy',d=>-nrad(d)-7).attr('text-anchor','middle').text(d=>{const t=d.r.topic.title;return t.length>34?t.slice(0,32)+'…':t});
 const fx=d=>(TOP[d.cat]||[.5,.5])[0]*W,fy=d=>(TOP[d.cat]||[.5,.5])[1]*H;
 const sim=G.sim=d3.forceSimulation(nodes).force('link',d3.forceLink(vis).id(d=>d.id).distance(e=>e.type==='yours'?60:80).strength(e=>e.type==='shared'?.08:.22))
  .force('charge',d3.forceManyBody().strength(-130)).force('x',d3.forceX(fx).strength(.17)).force('y',d3.forceY(fy).strength(.17)).force('col',d3.forceCollide(d=>nrad(d)+7))
  .alpha(Object.keys(G.pos).length?.35:1).on('tick',()=>{nodes.forEach(n=>{n.x=Math.max(14,Math.min(W-14,n.x));n.y=Math.max(22,Math.min(H-14,n.y));G.pos[n.id]=[n.x/W,n.y/H]});
   G.linkSel.attr('x1',e=>e.source.x).attr('y1',e=>e.source.y).attr('x2',e=>e.target.x).attr('y2',e=>e.target.y);G.nodeSel.attr('transform',d=>`translate(${d.x},${d.y})`);G.lblSel.attr('x',d=>d.x).attr('y',d=>d.y)});
 if(RMQ.matches){sim.stop();for(let i=0;i<160;i++)sim.tick();sim.on('tick')()}
 G.nodeSel.call(d3.drag().on('start',(e,d)=>{if(!e.active)sim.alphaTarget(.25).restart();d.fx=d.x;d.fy=d.y}).on('drag',(e,d)=>{d.fx=e.x;d.fy=e.y}).on('end',(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=null;d.fy=null}))
  .on('click',(e,d)=>{e.stopPropagation();selectNode(d.id)}).on('dblclick',(e,d)=>{e.stopPropagation();UI.viewId=d.id;location.hash='entry'})
  .on('keydown',(e,d)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(d.id)}})
  .on('mouseenter',(e,d)=>{G.hover=d.id;applyHL()}).on('mouseleave',()=>{G.hover=null;applyHL()});
 const zoom=d3.zoom().scaleExtent([.6,3]).on('zoom',e=>{z.attr('transform',e.transform);G.zt=e.transform});svg.call(zoom).on('dblclick.zoom',null);if(G.zt)svg.call(zoom.transform,G.zt);
 svg.on('click',()=>{if(UI.syn.sel)selectNode(null)});applyHL()}
const hashf=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967295};
function applyHL(){if(!G.nodeSel)return;const s=UI.syn.sel||G.hover,nb=new Set();if(s){nb.add(s);G.vis.forEach(e=>{if(e.source.id===s)nb.add(e.target.id);if(e.target.id===s)nb.add(e.source.id)})}
 const pk=new Set(),pn=new Set();if(UI.syn.path&&UI.syn.path.hops)UI.syn.path.hops.forEach(h=>{pk.add(h.e.k);pn.add(h.from);pn.add(h.to)});
 const q=UI.syn.q.trim().toLowerCase(),few=UI.syn.cache.nodes.length<=16,m=d=>q&&d.r.topic.title.toLowerCase().includes(q);
 const dimN=d=>(s&&!nb.has(d.id))||(pn.size&&!pn.has(d.id));
 G.nodeSel.classed('dim',dimN).classed('sel',d=>d.id===UI.syn.sel).classed('match',m);
 G.linkSel.classed('dim',e=>(s&&e.source.id!==s&&e.target.id!==s)||(pk.size&&!pk.has(e.k))).classed('onpath',e=>pk.has(e.k));
 G.lblSel.style('display',d=>(few||nb.has(d.id)||pn.has(d.id)||m(d)||(d.learnt&&(G.deg[d.id]||0)>=2))?null:'none').classed('dim',dimN)}
function selectNode(id){UI.syn.sel=id||null;const p=$('#gpanel');if(p){p.innerHTML=panelHTML();if(window.gsap&&!RMQ.matches)gsap.from(p.children,{y:10,opacity:0,duration:.35,stagger:.03,ease:'power2.out',clearProps:'all'})}applyHL()}
function panelHTML(){const d=UI.syn.cache;if(!d)return '';const T=id=>S.records[id]?S.records[id].topic.title:id,vis=visEdges(d),sel=UI.syn.sel&&S.records[UI.syn.sel];
 if(sel){const mine=vis.filter(e=>eid(e.source)===sel.id||eid(e.target)===sel.id),busy=aiBusy.has('syn:'+sel.id),others=d.nodes.filter(n=>n.id!==sel.id);
  return `<div class="tags">${catTag(sel.topic.cat)}${stTag(status(sel))}</div><h2 style="margin-top:12px">${esc(sel.topic.title)}</h2><p class="mute">${esc(summ(sel))}</p>
  <div class="acts"><button class="btn sm" data-act="entry" data-id="${esc(sel.id)}">Open topic</button><button class="btn sm dk" data-act="gfind" data-id="${esc(sel.id)}" ${busy||!ST.ai?'disabled':''}>${busy?'Looking…':'Find connections'}</button><button class="btn sm dk" data-act="gsel" data-id="">Overview</button></div>
  <h3>Connections (${mine.length})</h3>${mine.length?`<ul class="glist">${mine.map(e=>{const o=eid(e.source)===sel.id?eid(e.target):eid(e.source);return `<li><button data-act="gsel" data-id="${esc(o)}"><b>${esc(T(o))}</b>${e.whys.filter(w=>UI.syn.types.has(w.type)).slice(0,2).map(w=>`<span><i class="sw sw-${w.type}"></i>${esc(w.why)}</span>`).join('')}</button></li>`}).join('')}</ul>`:`<p class="mute">No connections yet. ${ST.ai?'Ask Claude to look, or link one yourself below.':'Link one yourself below.'}</p>`}
  ${others.length?`<h3>Connect it yourself</h3><label class="lab" for="g-lk-to">Connects to</label><select id="g-lk-to">${others.map(n=>`<option value="${esc(n.id)}">${esc(n.r.topic.title)}</option>`).join('')}</select><label class="lab" for="g-lk-note" style="margin-top:10px">How they connect</label><textarea id="g-lk-note" rows="2"></textarea><p style="margin-top:10px"><button class="btn sm hot" data-act="glink" data-id="${esc(sel.id)}">Save connection</button></p>`:''}`}
 const deg={};vis.forEach(e=>{deg[eid(e.source)]=(deg[eid(e.source)]||0)+1;deg[eid(e.target)]=(deg[eid(e.target)]||0)+1});
 const hubs=d.nodes.filter(n=>deg[n.id]).sort((a,b)=>deg[b.id]-deg[a.id]).slice(0,4),lone=d.nodes.filter(n=>!deg[n.id]).slice(0,6),br=vis.filter(e=>e.cross).slice(0,5);
 const opts=sel2=>d.nodes.map(n=>`<option value="${esc(n.id)}" ${UI.syn.path&&UI.syn.path[sel2]===n.id?'selected':''}>${esc(n.r.topic.title)}</option>`).join('');
 const P=UI.syn.path;
 return `<h2>Overview</h2><p class="mute">Tap a topic to see why it connects. Drag to rearrange; scroll or pinch to zoom.</p>
 ${br.length?`<h3>Across the hemispheres</h3><ul class="glist">${br.map(e=>`<li><button data-act="gsel" data-id="${esc(eid(e.source))}"><b>${esc(T(eid(e.source)))} and ${esc(T(eid(e.target)))}</b><span>${esc((e.whys[0]||{}).why||SYN_L[e.type])}</span></button></li>`).join('')}</ul>`:''}
 ${hubs.length?`<h3>Most connected</h3><ul class="glist">${hubs.map(n=>`<li><button data-act="gsel" data-id="${esc(n.id)}"><b>${esc(n.r.topic.title)}</b><span>${deg[n.id]} connection${deg[n.id]>1?'s':''}</span></button></li>`).join('')}</ul>`:''}
 ${lone.length&&d.nodes.length>1?`<h3>Loose ends</h3><ul class="glist">${lone.map(n=>`<li><button data-act="gsel" data-id="${esc(n.id)}"><b>${esc(n.r.topic.title)}</b><span>No connections yet</span></button></li>`).join('')}</ul>`:''}
 ${d.nodes.length>2?`<h3>Trace a path between two topics</h3><select id="gp-a" aria-label="From">${opts('a')}</select><select id="gp-b" aria-label="To" style="margin-top:8px">${opts('b')}</select><p style="margin-top:10px"><button class="btn sm dk" data-act="gtrace">Show the path</button></p>
 ${P?(P.hops.length?`<ol class="hops">${P.hops.map(h=>`<li><b>${esc(T(h.from))} to ${esc(T(h.to))}</b><span>${esc((h.e.whys[0]||{}).why||SYN_L[h.e.type])}</span></li>`).join('')}</ol>`:`<p class="mute">No path between these yet. Connect a topic in between.</p>`):''}`:''}`}
function listHTML(d){const vis=visEdges(d),T=id=>S.records[id]?S.records[id].topic.title:id;if(!vis.length)return `<div class="gbox"><p class="gnote">No connections to list yet.</p></div>`;
 return `<div class="gtable-wrap"><table class="gtable stack"><thead><tr><th>Topic</th><th>Connects to</th><th>Why</th><th>Kind</th></tr></thead><tbody>${vis.map(e=>`<tr><td><button class="lnk" data-act="gsel" data-id="${esc(eid(e.source))}">${esc(T(eid(e.source)))}</button></td><td><button class="lnk" data-act="gsel" data-id="${esc(eid(e.target))}">${esc(T(eid(e.target)))}</button></td><td>${esc((e.whys[0]||{}).why||'')}</td><td><i class="sw sw-${e.type}"></i>${esc(SYN_L[e.type])}</td></tr>`).join('')}</tbody></table></div>`}
function vSynapses(){const d=UI.syn.cache=graphData();if(UI.syn.sel&&!S.records[UI.syn.sel])UI.syn.sel=null;const n=d.nodes.length,vis=visEdges(d),m=vis.length,br=vis.filter(e=>e.cross).length,busy=aiBusy.has('syn:all');
 return `<section class="syn"><div class="wrap synin"><div class="synhead"><h1>${n<2?'Your map draws itself as you learn':`${n} topics, ${m} connection${m===1?'':'s'}`}</h1>
 <p class="synsub">${n<2?'Take two topics and they appear here, wired together: links you make, links Claude finds, and ideas they share.':`${br?`${br} cross from analytic to expressive. `:''}Each line carries a reason you can read and say aloud.`}</p></div>
 <div class="synbar"><input id="g-q" data-f="g-q" type="search" placeholder="Find a topic" value="${esc(UI.syn.q)}" aria-label="Find a topic"><div class="chips">${SYN_T.map(t=>`<button class="chip dk" data-act="gtype" data-v="${t}" aria-pressed="${UI.syn.types.has(t)}"><i class="sw sw-${t}"></i>${SYN_L[t]}</button>`).join('')}</div>
 <div class="acts"><button class="btn sm dk" data-act="gview" data-v="${UI.syn.view==='map'?'list':'map'}">${UI.syn.view==='map'?'List view':'Map view'}</button><button class="btn sm hot" data-act="gall" ${busy||!ST.ai||n<2?'disabled':''}>${busy?'Looking for connections…':'Find new connections'}</button></div></div>
 <div class="syngrid">${UI.syn.view==='map'?`<div class="gbox" id="gbox"></div>`:listHTML(d)}<aside class="gpanel" id="gpanel">${panelHTML()}</aside></div></div></section>`}
async function discoverFor(r,silent){const others=recs().filter(x=>taken(x)&&x.id!==r.id).sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,70);if(!others.length){if(!silent)toast('Connections need at least two topics.');return}
 const k='syn:'+r.id;if(aiBusy.has(k))return;await aiWait();if(!ST.ai){if(!silent)toast(aiMsg({code:'unavailable'}));return}aiBusy.add(k);if(route()==='synapses')selectNode(UI.syn.sel);
 try{const v=await ask(`You are mapping connections in a learner's personal knowledge base.

NEW TOPIC: [${r.id}] ${r.topic.title} (${CAT[r.topic.cat]}). ${summ(r)}

EARLIER TOPICS:
${others.map(o=>`- [${o.id}] ${o.topic.title} (${CAT[o.topic.cat]}): ${summ(o)}`).join('\n')}

Find up to 5 genuine, non-obvious intellectual connections between the NEW TOPIC and the earlier topics: a shared mechanism, a causal or historical link, the same underlying idea in another field, or an illuminating contrast. Skip weak links such as merely sharing a category. Each "why" is one specific sentence a curious person could say aloud in conversation. Use well-established knowledge and do not invent facts.
Reply with only JSON: [{"to":"<an id from the list>","kind":"mechanism|cause|history|analogy|contrast","strength":2,"why":"..."}] with strength from 1 to 3. Reply [] if there are none.`);
  const ids=new Set(others.map(o=>o.id));r.synapses=(Array.isArray(v)?v:[]).filter(x=>x&&ids.has(x.to)&&str(x.why)).slice(0,5).map(x=>({to:x.to,why:str(x.why,400),kind:str(x.kind,20),strength:[1,2,3].includes(+x.strength)?+x.strength:2,at:now()}));r.synAt=now();persistRec(r);
  if(r.synapses.length)toast(`${r.synapses.length} new connection${r.synapses.length>1?'s':''} for "${r.topic.title.slice(0,48)}". See Synapses.`);else if(!silent)toast('No strong connections yet. They will appear as you learn more.')}
 catch(e){if(!silent)toast(aiMsg(e))}finally{aiBusy.delete(k);if(route()==='synapses')render()}}
async function discoverAll(){const list=recs().filter(taken).sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,90);if(list.length<2)return;const k='syn:all';if(aiBusy.has(k))return;await aiWait();if(!ST.ai){toast(aiMsg({code:'unavailable'}));return}aiBusy.add(k);render();
 const have=new Set();for(const r of list){for(const l of r.links||[])have.add([r.id,l.to].sort().join('|'));for(const x of r.synapses||[])have.add([r.id,x.to].sort().join('|'))}
 try{const v=await ask(`You are mapping connections in a learner's personal knowledge base. These are the topics they have studied:
${list.map(o=>`- [${o.id}] ${o.topic.title} (${CAT[o.topic.cat]}): ${summ(o)}`).join('\n')}

Pairs already connected (skip them): ${[...have].join(', ')||'none'}

Find up to 12 of the strongest, non-obvious intellectual connections between pairs of these topics: a shared mechanism, a causal or historical link, the same underlying idea in another field, or an illuminating contrast. Prefer pairs from different subjects. Each "why" is one specific sentence a curious person could say aloud. Use well-established knowledge and do not invent facts.
Reply with only JSON: [{"a":"<id>","b":"<id>","kind":"mechanism|cause|history|analogy|contrast","strength":2,"why":"..."}]`);
  const ids=new Set(list.map(o=>o.id));let n=0;for(const x of Array.isArray(v)?v:[]){if(!x||!ids.has(x.a)||!ids.has(x.b)||x.a===x.b||!str(x.why))continue;const key=[x.a,x.b].sort().join('|');if(have.has(key))continue;have.add(key);const r=S.records[x.a];r.synapses=(r.synapses||[]).concat({to:x.b,why:str(x.why,400),kind:str(x.kind,20),strength:[1,2,3].includes(+x.strength)?+x.strength:2,at:now()}).slice(-12);persistRec(r);n++}
  toast(n?`Found ${n} new connection${n>1?'s':''}.`:'No new strong connections this time.')}
 catch(e){toast(aiMsg(e))}finally{aiBusy.delete(k);render()}}
const autoSyn=r=>{if(ST.ai&&recs().filter(taken).length>1&&(!r.synAt||now()-r.synAt>6e5))setTimeout(()=>discoverFor(r,true),600)};
