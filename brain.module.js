import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
try{
const host=document.getElementById('stage'),cv=document.getElementById('brain'),lab=document.getElementById('blabel');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,small=Math.min(innerWidth,innerHeight)<700;
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x000000,0);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,50),root=new THREE.Group();scene.add(root);
const N=new ImprovedNoise();let sd=11;const rand=()=>(sd=sd*16807%2147483647)/2147483647;
const COL={L:new THREE.Color('#8cc8ff'),R:new THREE.Color('#ff7d9e'),B:new THREE.Color('#ffe2a8')};
const P=[],C=[],S=[],BR=[],SD=[],tc=new THREE.Color(),nv=new THREE.Vector3();
const colorAt=x=>{const t=THREE.MathUtils.smoothstep(x,-.3,.3);return t<.5?tc.copy(COL.L).lerp(COL.B,t*2):tc.copy(COL.B).lerp(COL.R,(t-.5)*2)};
const push=(x,y,z,s,b)=>{P.push(x,y,z);colorAt(x);C.push(tc.r,tc.g,tc.b);S.push(s);BR.push(b);SD.push(rand())};
const RX=.5,RY=.56,RZ=.93;
/* cerebral hemispheres: ellipsoids with a flat medial wall, flattened base, temporal bulge and ridged-noise gyri */
const HN=small?5200:9500;
for(const s of[-1,1]){const cx=s*.5;for(let i=0;i<HN;i++){
 const u=rand()*2-1,th=rand()*6.2832,r=Math.sqrt(1-u*u);let lx=r*Math.cos(th),dy=u,dz=r*Math.sin(th);
 if(lx<-.9){if(rand()<.65)continue;lx=-.9}
 if(dy<-.55)dy=-.55+(dy+.55)*.3;
 const front=Math.max(0,-dz);let x=cx+s*lx*RX*(1-.18*front*front),y=dy*RY,z=dz*RZ;
 const tb=Math.exp(-((dz+.12)**2)/.09)*Math.max(0,-dy)*Math.max(0,lx);y-=tb*.16;x+=s*tb*.05;
 const w=N.noise(x*2.1+11,y*2.1,z*2.1)*.55,f=5.4,n=N.noise((x+w)*f,(y+w)*f,(z-w)*f),cr=Math.max(0,Math.min(1,1-Math.abs(n)*2.3));
 nv.set(s*lx/RX,dy/RY,dz/RZ).normalize();const d=(cr-.55)*.065;x+=nv.x*d;y+=nv.y*d;z+=nv.z*d;
 push(x,y,z,2+rand()*1.7,.22+.78*cr*cr)}}
/* cerebellum with folia */
for(let i=0;i<(small?900:1800);i++){const u=rand()*2-1,th=rand()*6.2832,r=Math.sqrt(1-u*u);let x=r*Math.cos(th)*.6,y=-.44+u*.23,z=.64+r*Math.sin(th)*.3;
 const fol=.5+.5*Math.sin(y*95+Math.abs(x)*3);x*=1+.03*fol;push(x,y,z,1.8+rand(),.18+.62*fol*fol)}
/* brainstem */
for(let i=0;i<(small?260:480);i++){const t=rand(),a=rand()*6.2832,rr=.09+.02*Math.sin(t*9);push(Math.cos(a)*rr,-.36-t*.62,.32+t*.12+Math.sin(a)*rr*.8,1.6+rand(),.15+.2*rand())}
/* region anchors (metaphor map) */
const surf=(s,a,b,c)=>{const l=Math.hypot(a,b,c),lx=a/l,dy=b/l,dz=c/l,fr=Math.max(0,-dz);return new THREE.Vector3(s*.5+s*lx*RX*(1-.18*fr*fr),dy*RY,dz*RZ)};
const A={econ:surf(-1,.35,.65,-.68),biz:surf(-1,.7,.35,-.62),pol:surf(-1,.2,.85,-.45),law:surf(-1,.55,-.05,-.83),lang:surf(-1,.92,-.25,-.2),tech:surf(-1,.55,.8,.15),sci:surf(-1,.7,.45,.55),geo:surf(-1,.9,.3,.15),body:surf(-1,.35,.92,-.05),
 art:surf(1,.45,.35,.82),photo:surf(1,.8,.05,.6),film:surf(1,.2,.7,.68),music:surf(1,.93,-.3,-.05),lit:surf(1,.8,-.2,-.55),food:surf(1,.65,.25,-.7),travel:surf(1,.6,.75,.1),
 phil:new THREE.Vector3(-.07,.42,-.62),psych:new THREE.Vector3(.07,.4,-.7),soc:new THREE.Vector3(-.07,.5,-.05),odd:new THREE.Vector3(.14,-.2,-.25),hist:new THREE.Vector3(.12,-.14,.08),india:new THREE.Vector3(-.12,-.12,.1),net:new THREE.Vector3(0,.05,.16),eco:new THREE.Vector3(.07,.5,.42),sport:new THREE.Vector3(-.22,-.42,.74),games:new THREE.Vector3(.22,-.42,.74)};
/* deep nuclei glow */
for(const k of['odd','hist','india','net']){const a=A[k];for(let i=0;i<(small?70:140);i++){const g=()=>(rand()+rand()+rand()-1.5)*.09;push(a.x+g(),a.y+g(),a.z+g(),2.2+rand(),.45+.4*rand())}}
/* neural dust */
for(let i=0;i<(small?500:1100);i++){const s=rand()<.5?-1:1,u=rand()*2-1,th=rand()*6.2832,r=Math.sqrt(1-u*u)*Math.cbrt(rand());push(s*.5+s*Math.abs(r*Math.cos(th))*.4,u*.42,r*Math.sin(th)*.8,1.4+rand(),.08+.18*rand())}
const NP=P.length/3,heat=new Float32Array(NP),floor=new Float32Array(NP);
const vs=`attribute vec3 aColor;attribute float aSize,aBright,aSeed,aHeat;uniform float uTime,uPR,uScale;varying vec3 vC;varying float vA;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float h=clamp(aHeat,0.,1.6);
float tw=.78+.22*sin(uTime*1.4+aSeed*6.283);gl_PointSize=aSize*(1.+h*1.7)*uPR*uScale/-mv.z;
vC=mix(aColor,vec3(1.,.97,.93),clamp(h*.7,0.,1.));vA=(.12+.88*aBright)*tw*.9+h*.9;}`;
const fs=`varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d);a*=a;gl_FragColor=vec4(vC*a*vA,a*vA);}`;
const U={uTime:{value:0},uPR:{value:renderer.getPixelRatio()},uScale:{value:110}};
const mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('aColor',new THREE.Float32BufferAttribute(C,3));
geo.setAttribute('aSize',new THREE.Float32BufferAttribute(S,1));geo.setAttribute('aBright',new THREE.Float32BufferAttribute(BR,1));geo.setAttribute('aSeed',new THREE.Float32BufferAttribute(SD,1));
const hAttr=new THREE.BufferAttribute(heat,1);hAttr.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aHeat',hAttr);root.add(new THREE.Points(geo,mat));
/* faint synaptic web */
const LP=[],LC=[];for(let k=0;k<(small?500:1100);k++){const i=Math.floor(rand()*NP);for(let t=0;t<40;t++){const j=Math.floor(rand()*NP);const dx=P[i*3]-P[j*3],dy=P[i*3+1]-P[j*3+1],dz=P[i*3+2]-P[j*3+2],dd=dx*dx+dy*dy+dz*dz;if(dd<.012&&dd>.0008){LP.push(P[i*3],P[i*3+1],P[i*3+2],P[j*3],P[j*3+1],P[j*3+2]);LC.push(C[i*3],C[i*3+1],C[i*3+2],C[j*3],C[j*3+1],C[j*3+2]);break}}}
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(LP,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(LC,3));
root.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false})));
/* signals: travelling impulses with trails */
const SIG=72,TR=7,sp=new Float32Array(SIG*TR*3),sc=new Float32Array(SIG*TR*3),ss=new Float32Array(SIG*TR),sb=new Float32Array(SIG*TR).fill(1),sh=new Float32Array(SIG*TR).fill(.9),sse=new Float32Array(SIG*TR);
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('aColor',new THREE.BufferAttribute(sc,3));sg.setAttribute('aSize',new THREE.BufferAttribute(ss,1));sg.setAttribute('aBright',new THREE.BufferAttribute(sb,1));sg.setAttribute('aSeed',new THREE.BufferAttribute(sse,1));sg.setAttribute('aHeat',new THREE.BufferAttribute(sh,1));
const sPts=new THREE.Points(sg,mat);sPts.frustumCulled=false;root.add(sPts);
const sigs=Array.from({length:SIG},()=>({on:false,a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),t:0,d:1,col:new THREE.Color(),hit:null}));
const ZC={L:COL.L,R:COL.R,B:COL.B},Z={econ:'L',biz:'L',pol:'L',law:'L',lang:'L',tech:'L',sci:'L',geo:'L',body:'L',art:'R',photo:'R',film:'R',music:'R',lit:'R',food:'R',travel:'R'};
const zone=k=>Z[k]||'B';
function signal(a,b,dur,col,hit){const g=sigs.find(x=>!x.on);if(!g)return;g.on=true;g.a.copy(a);g.b.copy(b);g.c.copy(a).add(b).multiplyScalar(.5);const out=g.c.length()<.05?new THREE.Vector3(0,1,0):g.c.clone().normalize();g.c.addScaledVector(out,.35+a.distanceTo(b)*.25);g.t=0;g.d=dur;g.col.copy(col);g.hit=hit||null}
let hot=false;
function burst(p,rad,amt){const r2=rad*rad;for(let i=0;i<NP;i++){const dx=P[i*3]-p.x,dy=P[i*3+1]-p.y,dz=P[i*3+2]-p.z,d2=dx*dx+dy*dy+dz*dz;if(d2<r2){const f=1-Math.sqrt(d2)/rad,v=amt*f*f;if(v>heat[i])heat[i]=v}}hot=true}
const rndPt=()=>{const i=Math.floor(rand()*NP);return new THREE.Vector3(P[i*3],P[i*3+1],P[i*3+2])};
/* learnt-topic neurons */
const NMAX=600,np=new Float32Array(NMAX*3),nc=new Float32Array(NMAX*3),ns=new Float32Array(NMAX),nb=new Float32Array(NMAX).fill(1),nh=new Float32Array(NMAX).fill(.55),nse=new Float32Array(NMAX);
const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(np,3));ng.setAttribute('aColor',new THREE.BufferAttribute(nc,3));ng.setAttribute('aSize',new THREE.BufferAttribute(ns,1));ng.setAttribute('aBright',new THREE.BufferAttribute(nb,1));ng.setAttribute('aSeed',new THREE.BufferAttribute(nse,1));ng.setAttribute('aHeat',new THREE.BufferAttribute(nh,1));
const nPts=new THREE.Points(ng,mat);nPts.frustumCulled=false;root.add(nPts);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967295};
let stateKey='',hover=null,label=null,lastBump=0;
const api={onPick:null,
 setState(st){const key=JSON.stringify(st);if(key===stateKey)return;stateKey=key;floor.fill(0);
  for(const [k,c] of Object.entries(st.explored||{})){if(!c||!A[k])continue;const a=A[k],rad=.22,amt=Math.min(.42,.1+.06*c),r2=rad*rad;for(let i=0;i<NP;i++){const dx=P[i*3]-a.x,dy=P[i*3+1]-a.y,dz=P[i*3+2]-a.z,d2=dx*dx+dy*dy+dz*dz;if(d2<r2){const v=amt*(1-Math.sqrt(d2)/rad);if(v>floor[i])floor[i]=v}}}
  const L=(st.lit||[]).slice(0,NMAX);ns.fill(0);L.forEach((t,i)=>{const a=A[t.cat];if(!a)return;const h1=hash(t.id),h2=hash(t.id+'y'),h3=hash(t.id+'z');np[i*3]=a.x+(h1-.5)*.16;np[i*3+1]=a.y+(h2-.5)*.14;np[i*3+2]=a.z+(h3-.5)*.16;const c=ZC[zone(t.cat)];nc[i*3]=c.r*.5+.5;nc[i*3+1]=c.g*.5+.5;nc[i*3+2]=c.b*.5+.5;ns[i]=7.5;nse[i]=h1});
  ['position','aColor','aSize','aSeed'].forEach(n=>ng.attributes[n].needsUpdate=true);hot=true},
 fire(cat){return new Promise(res=>{const a=A[cat];if(!a)return res();showLabel(null);
  if(RM){burst(a,.34,1.4);showLabel(cat,true);return setTimeout(res,200)}
  const ks=Object.keys(A);for(let i=0;i<14;i++)setTimeout(()=>{const p=rndPt();burst(p,.13,.95);signal(p,a,.75+Math.random()*.45,ZC[zone(ks[Math.floor(Math.random()*ks.length)])])},i*55);
  setTimeout(()=>{burst(a,.36,1.6);showLabel(cat,true)},1280);setTimeout(res,1480)})},
 clear(){showLabel(null)}};
const NAMES=window.OMNI_REGIONS||{};
function showLabel(cat,pick){label=cat;lab.hidden=!cat;if(!cat)return;const n=NAMES[cat]||{};lab.className='blabel '+(pick?'pick ':'')+'z'+zone(cat);lab.querySelector('b').textContent=n.cat||cat;lab.querySelector('span').textContent=pick?(n.region||''):(n.region||'')+(n.extra?'. '+n.extra:'')}
/* layout + interaction */
let W=1,H=1,px=0,py=0,vis=true;
function resize(){W=host.clientWidth;H=host.clientHeight;renderer.setSize(W,H,false);cam.aspect=W/H;const R=(W/H<1?4.9/Math.pow(W/H,.55):4.6);const el=.62;cam.position.set(0,Math.sin(el)*R,Math.cos(el)*R);cam.lookAt(0,-.12,0);cam.updateProjectionMatrix();U.uScale.value=H*.19}
new ResizeObserver(resize).observe(host);resize();
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(host);
const pv=new THREE.Vector3();
const proj=a=>{pv.copy(a).applyMatrix4(root.matrixWorld).project(cam);return[(pv.x+1)/2*W,(1-pv.y)/2*H,pv.z]};
host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;px=x/W-.5;py=y/H-.5;if(e.pointerType!=='mouse')return;
 let best=null,bd=38;for(const k in A){const [sx,sy]=proj(A[k]),d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=k}}if(best!==hover){hover=best;host.style.cursor=best?'pointer':'';if(!label||!lab.classList.contains('pick'))showLabel(best,false)}});
host.addEventListener('pointerleave',()=>{hover=null;px=py=0;host.style.cursor='';if(!lab.classList.contains('pick'))showLabel(null)});
host.addEventListener('click',e=>{if(hover&&api.onPick)api.onPick(hover)});
/* wake-up sweep */
if(!RM){for(let i=0;i<9;i++)setTimeout(()=>{const z=-.9+i*.22;burst(new THREE.Vector3(-.5,.2,z),.3,.55);burst(new THREE.Vector3(.5,.2,z),.3,.55)},150+i*120)}
let ambient=0;const clock=new THREE.Clock();
function frame(){requestAnimationFrame(frame);if(!vis||document.hidden||!host.offsetParent)return;const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;U.uTime.value=t;
 root.rotation.y=(RM?0:.3*Math.sin(t*.11))+px*.35;root.rotation.x=py*.14;
 if(!RM&&(ambient-=dt)<0){ambient=.35+Math.random()*.9;const a=rndPt(),b=rndPt();if(a.distanceTo(b)>.35)signal(a,b,1.1+Math.random(),ZC[a.x<-.2?'L':a.x>.2?'R':'B'])}
 if(hover&&t-lastBump>.3){lastBump=t;burst(A[hover],.24,.75)}
 let act=false;for(let i=0;i<SIG;i++){const g=sigs[i];for(let k=0;k<TR;k++){const j=i*TR+k;if(!g.on){ss[j]=0;continue}act=true;const tt=Math.max(0,Math.min(1,g.t-k*.035)),u=1-tt;
  sp[j*3]=u*u*g.a.x+2*u*tt*g.c.x+tt*tt*g.b.x;sp[j*3+1]=u*u*g.a.y+2*u*tt*g.c.y+tt*tt*g.b.y;sp[j*3+2]=u*u*g.a.z+2*u*tt*g.c.z+tt*tt*g.b.z;sc[j*3]=g.col.r;sc[j*3+1]=g.col.g;sc[j*3+2]=g.col.b;ss[j]=(7-k)*1.05}
  if(g.on){g.t+=dt/g.d;if(g.t>1+TR*.035){g.on=false;burst(g.b,.1,.7)}}}
 ['position','aColor','aSize'].forEach(n=>sg.attributes[n].needsUpdate=true);
 if(hot){let any=false;const dec=Math.pow(.25,dt);for(let i=0;i<NP;i++){const h=heat[i]*dec;heat[i]=h<floor[i]?floor[i]:h;if(heat[i]>floor[i]+.003)any=true}hAttr.needsUpdate=true;hot=any}
 if(label){const [sx,sy]=proj(A[label]);lab.style.transform=`translate(${Math.round(sx)}px,${Math.round(sy)}px)`}
 renderer.render(scene,cam)}
frame();
host.classList.add('gl');window.OmniBrain=api;window.dispatchEvent(new Event('omnibrain'));
}catch(e){console.warn('Brain unavailable',e)}
