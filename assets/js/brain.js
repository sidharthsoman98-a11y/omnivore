// The living brain on the home screen. 26 subjects map to regions (a metaphor, not
// neuroscience). Particles form gyri; signals race along arcs; a thought wave sweeps
// front to back; the pointer lights up the tissue beneath it; drawing a topic turns
// the brain to face the chosen region and sets it off.

import * as THREE from '../vendor/three.module.min.js';
import { ImprovedNoise } from '../vendor/ImprovedNoise.js';

const ZONE = { math: 'L', eng: 'L', fashion: 'R', vgame: 'R', econ: 'L', biz: 'L', pol: 'L', law: 'L', lang: 'L', tech: 'L', sci: 'L', geo: 'L', body: 'L', art: 'R', photo: 'R', film: 'R', music: 'R', lit: 'R', food: 'R', travel: 'R' };
const zone = k => ZONE[k] || 'B';

export function createBrain({ host, canvas, label, names = {} }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60), root = new THREE.Group();
  scene.add(root);
  const N = new ImprovedNoise(); let sd = 11; const rand = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const COL = { L: new THREE.Color('#9fdcff'), R: new THREE.Color('#ff8fcb'), B: new THREE.Color('#ffdd8a') };
  const P = [], C = [], S = [], BR = [], SD = [], NR = [], tc = new THREE.Color(), nv = new THREE.Vector3();
  const colorAt = x => { const t = THREE.MathUtils.smoothstep(x, -.3, .3); return t < .5 ? tc.copy(COL.L).lerp(COL.B, t * 2) : tc.copy(COL.B).lerp(COL.R, (t - .5) * 2); };
  const push = (x, y, z, s, b, n) => { P.push(x, y, z); colorAt(x); C.push(tc.r, tc.g, tc.b); S.push(s); BR.push(b); SD.push(rand()); NR.push(n ? n.x : 0, n ? n.y : 0, n ? n.z : 0); };
  const RX = .5, RY = .56, RZ = .93;

  // Cerebral hemispheres: ellipsoids with a flat medial wall, a flattened base,
  // a temporal bulge and ridged noise for the gyri.
  const HN = small ? 8500 : 19000;
  for (const s of [-1, 1]) {
    const cx = s * .5;
    for (let i = 0, tries = 0; i < HN && tries < HN * 12; tries++) {
      const u = rand() * 2 - 1, th = rand() * 6.2832, r = Math.sqrt(1 - u * u);
      let lx = r * Math.cos(th), dy = u, dz = r * Math.sin(th);
      if (lx < -.9) { if (rand() < .65) continue; lx = -.9; }
      if (dy < -.55) dy = -.55 + (dy + .55) * .3;
      const front = Math.max(0, -dz);
      let x = cx + s * lx * RX * (1 - .18 * front * front), y = dy * RY, z = dz * RZ;
      const tb = Math.exp(-((dz + .12) ** 2) / .09) * Math.max(0, -dy) * Math.max(0, lx); y -= tb * .16; x += s * tb * .05;
      const w = N.noise(x * 2.3 + 11, y * 2.3, z * 2.3) * .6, fq = 7.2, n = N.noise((x + w) * fq, (y + w) * fq, (z - w) * fq), cr = Math.max(0, Math.min(1, 1 - Math.abs(n) * 3.4));
      if (rand() > .025 + .975 * Math.pow(cr, 3)) continue; i++;
      nv.set(s * lx / RX, dy / RY, dz / RZ).normalize(); const d = (cr - .55) * .065; x += nv.x * d; y += nv.y * d; z += nv.z * d;
      push(x, y, z, 1.5 + rand() * 1.1, .35 + .65 * cr, nv);
    }
  }
  for (let i = 0; i < (small ? 800 : 1800); i++) { // cerebellum with folia
    const u = rand() * 2 - 1, th = rand() * 6.2832, r = Math.sqrt(1 - u * u); let x = r * Math.cos(th) * .6; const y = -.44 + u * .23, z = .64 + r * Math.sin(th) * .3;
    const fol = .5 + .5 * Math.sin(y * 95 + Math.abs(x) * 3); x *= 1 + .03 * fol; nv.set(x / .6, (y + .44) / .23, (z - .64) / .3).normalize(); push(x, y, z, 1.8 + rand(), .18 + .62 * fol * fol, nv);
  }
  for (let i = 0; i < (small ? 240 : 480); i++) { // brainstem
    const t = rand(), a = rand() * 6.2832, rr = .09 + .02 * Math.sin(t * 9); nv.set(Math.cos(a), 0, Math.sin(a)); push(Math.cos(a) * rr, -.36 - t * .62, .32 + t * .12 + Math.sin(a) * rr * .8, 1.6 + rand(), .15 + .2 * rand(), nv);
  }
  const surf = (s, a, b, c) => { const l = Math.hypot(a, b, c), lx = a / l, dy = b / l, dz = c / l, fr = Math.max(0, -dz); return new THREE.Vector3(s * .5 + s * lx * RX * (1 - .18 * fr * fr), dy * RY, dz * RZ); };
  const A = {
    econ: surf(-1, .35, .65, -.68), biz: surf(-1, .7, .35, -.62), pol: surf(-1, .2, .85, -.45), law: surf(-1, .55, -.05, -.83), lang: surf(-1, .92, -.25, -.2), tech: surf(-1, .55, .8, .15), sci: surf(-1, .7, .45, .55), geo: surf(-1, .9, .3, .15), body: surf(-1, .35, .92, -.05),
    art: surf(1, .45, .35, .82), photo: surf(1, .8, .05, .6), film: surf(1, .2, .7, .68), music: surf(1, .93, -.3, -.05), lit: surf(1, .8, -.2, -.55), food: surf(1, .65, .25, -.7), travel: surf(1, .6, .75, .1),
    math: surf(-1, .78, -.15, .58), eng: surf(-1, .4, -.4, .8), fashion: surf(1, .4, .88, -.3), vgame: surf(1, .78, -.4, .45),
    media: new THREE.Vector3(-.12, .28, -.32), city: new THREE.Vector3(.12, .22, .3), myth: new THREE.Vector3(0, -.32, -.08),
    phil: new THREE.Vector3(-.07, .42, -.62), psych: new THREE.Vector3(.07, .4, -.7), soc: new THREE.Vector3(-.07, .5, -.05), odd: new THREE.Vector3(.14, -.2, -.25), hist: new THREE.Vector3(.12, -.14, .08), india: new THREE.Vector3(-.12, -.12, .1), net: new THREE.Vector3(0, .05, .16), eco: new THREE.Vector3(.07, .5, .42), sport: new THREE.Vector3(-.22, -.42, .74), games: new THREE.Vector3(.22, -.42, .74),
  };
  for (const k of ['odd', 'hist', 'india', 'net']) { const a = A[k]; for (let i = 0; i < (small ? 60 : 140); i++) { const g = () => (rand() + rand() + rand() - 1.5) * .09; push(a.x + g(), a.y + g(), a.z + g(), 2.2 + rand(), .45 + .4 * rand()); } }
  for (let i = 0; i < (small ? 450 : 1100); i++) { const s = rand() < .5 ? -1 : 1, u = rand() * 2 - 1, th = rand() * 6.2832, r = Math.sqrt(1 - u * u) * Math.cbrt(rand()); push(s * .5 + s * Math.abs(r * Math.cos(th)) * .4, u * .42, r * Math.sin(th) * .8, 1.4 + rand(), .08 + .18 * rand()); }

  const NP = P.length / 3, heat = new Float32Array(NP), floor = new Float32Array(NP);
  const vs = `attribute vec3 aColor,aNormal;attribute float aSize,aBright,aSeed,aHeat;
uniform float uTime,uPR,uScale,uWaveZ,uWaveAmp,uPtrAmp;uniform vec3 uPtr;varying vec3 vC;varying float vA;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
float wv=exp(-pow((position.z-uWaveZ)*7.,2.))*uWaveAmp;
float pd=distance(position,uPtr);float pg=exp(-pd*pd*38.)*uPtrAmp;
float h=clamp(aHeat+wv*.55+pg*.9,0.,1.8);
float tw=.78+.22*sin(uTime*1.4+aSeed*6.283);gl_PointSize=aSize*(1.+h*1.6)*uPR*uScale/-mv.z;
vC=mix(aColor,vec3(1.,.97,.95),clamp(h*.65,0.,1.));float fc=.55;if(length(aNormal)>.1){vec3 n=normalize(normalMatrix*aNormal);fc=dot(n,normalize(-mv.xyz));}
float lit=smoothstep(-.45,.55,fc),rim=pow(1.-abs(fc),3.);vA=((.08+.92*aBright)*tw*.8)*(.14+.86*lit)+rim*.26*lit+h*.85;}`;
  const fs = `varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d);a*=a;gl_FragColor=vec4(vC*a*vA,a*vA);}`;
  const U = { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uScale: { value: 110 }, uWaveZ: { value: -9 }, uWaveAmp: { value: 0 }, uPtr: { value: new THREE.Vector3(9, 9, 9) }, uPtrAmp: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('aColor', new THREE.Float32BufferAttribute(C, 3));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(S, 1)); geo.setAttribute('aNormal', new THREE.Float32BufferAttribute(NR, 3));
  geo.setAttribute('aBright', new THREE.Float32BufferAttribute(BR, 1)); geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(SD, 1));
  const hAttr = new THREE.BufferAttribute(heat, 1); hAttr.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aHeat', hAttr);
  root.add(new THREE.Points(geo, mat));

  // Faint synaptic web.
  const LP = [], LC = [];
  for (let k = 0; k < (small ? 450 : 1100); k++) { const i = Math.floor(rand() * NP); for (let t = 0; t < 40; t++) { const j = Math.floor(rand() * NP); const dx = P[i * 3] - P[j * 3], dy = P[i * 3 + 1] - P[j * 3 + 1], dz = P[i * 3 + 2] - P[j * 3 + 2], dd = dx * dx + dy * dy + dz * dz; if (dd < .012 && dd > .0008) { LP.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], P[j * 3], P[j * 3 + 1], P[j * 3 + 2]); LC.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2], C[j * 3], C[j * 3 + 1], C[j * 3 + 2]); break; } } }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(LC, 3));
  const webMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false });
  root.add(new THREE.LineSegments(lg, webMat));

  // Starfield behind everything, in world space so it parallaxes against the brain.
  const SN = small ? 500 : 1100, spos = new Float32Array(SN * 3), scol = new Float32Array(SN * 3), ssz = new Float32Array(SN), sbr = new Float32Array(SN), sseed = new Float32Array(SN);
  for (let i = 0; i < SN; i++) {
    const u = rand() * 2 - 1, th = rand() * 6.2832, r = 6 + rand() * 9, q = Math.sqrt(1 - u * u);
    spos[i * 3] = q * Math.cos(th) * r; spos[i * 3 + 1] = u * r * .7; spos[i * 3 + 2] = q * Math.sin(th) * r - 4;
    const c = [COL.L, COL.R, COL.B][Math.floor(rand() * 3)]; scol[i * 3] = c.r * .6 + .4; scol[i * 3 + 1] = c.g * .6 + .4; scol[i * 3 + 2] = c.b * .6 + .4;
    ssz[i] = .8 + rand() * 1.6; sbr[i] = .1 + rand() * .35; sseed[i] = rand();
  }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3)); sgeo.setAttribute('aColor', new THREE.BufferAttribute(scol, 3)); sgeo.setAttribute('aSize', new THREE.BufferAttribute(ssz, 1));
  sgeo.setAttribute('aBright', new THREE.BufferAttribute(sbr, 1)); sgeo.setAttribute('aSeed', new THREE.BufferAttribute(sseed, 1)); sgeo.setAttribute('aHeat', new THREE.BufferAttribute(new Float32Array(SN), 1)); sgeo.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(SN * 3), 3));
  const stars = new THREE.Points(sgeo, mat); scene.add(stars);

  // Signals: impulses with trails along arcs over the cortex.
  const SIG = small ? 60 : 96, TR = 14, sp = new Float32Array(SIG * TR * 3), sc = new Float32Array(SIG * TR * 3), ss = new Float32Array(SIG * TR), sb = new Float32Array(SIG * TR).fill(1), sh = new Float32Array(SIG * TR).fill(.35), sse = new Float32Array(SIG * TR);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aColor', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('aSize', new THREE.BufferAttribute(ss, 1)); sg.setAttribute('aBright', new THREE.BufferAttribute(sb, 1)); sg.setAttribute('aSeed', new THREE.BufferAttribute(sse, 1)); sg.setAttribute('aHeat', new THREE.BufferAttribute(sh, 1)); sg.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(SIG * TR * 3), 3));
  const sPts = new THREE.Points(sg, mat); sPts.frustumCulled = false; root.add(sPts);
  const sigs = Array.from({ length: SIG }, () => ({ on: false, a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), t: 0, d: 1, col: new THREE.Color() }));
  const ZC = { L: COL.L, R: COL.R, B: COL.B };
  function signal(a, b, dur, col) {
    const g = sigs.find(x => !x.on); if (!g) return;
    g.on = true; g.a.copy(a); g.b.copy(b); g.c.copy(a).add(b).multiplyScalar(.5);
    const out = g.c.length() < .05 ? new THREE.Vector3(0, 1, 0) : g.c.clone().normalize();
    g.c.addScaledVector(out, .35 + a.distanceTo(b) * .25); g.t = 0; g.d = dur; g.col.copy(col);
  }
  let hot = false;
  function burst(p, rad, amt) { const r2 = rad * rad; for (let i = 0; i < NP; i++) { const dx = P[i * 3] - p.x, dy = P[i * 3 + 1] - p.y, dz = P[i * 3 + 2] - p.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < r2) { const f = 1 - Math.sqrt(d2) / rad, v = amt * f * f; if (v > heat[i]) heat[i] = v; } } hot = true; }
  const rndPt = () => { const i = Math.floor(rand() * NP); return new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); };

  // Learnt topics glow as neurons in their region.
  const NMAX = 800, np = new Float32Array(NMAX * 3), nc = new Float32Array(NMAX * 3), ns = new Float32Array(NMAX), nb = new Float32Array(NMAX).fill(1), nh = new Float32Array(NMAX).fill(.55), nse = new Float32Array(NMAX);
  const ng = new THREE.BufferGeometry();
  ng.setAttribute('position', new THREE.BufferAttribute(np, 3)); ng.setAttribute('aColor', new THREE.BufferAttribute(nc, 3)); ng.setAttribute('aSize', new THREE.BufferAttribute(ns, 1)); ng.setAttribute('aBright', new THREE.BufferAttribute(nb, 1)); ng.setAttribute('aSeed', new THREE.BufferAttribute(nse, 1)); ng.setAttribute('aHeat', new THREE.BufferAttribute(nh, 1)); ng.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(NMAX * 3), 3));
  const nPts = new THREE.Points(ng, mat); nPts.frustumCulled = false; root.add(nPts);
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };

  // ---------- state ----------
  let stateKey = '', hover = null, shown = null, lastBump = 0, pick = null;
  let yaw = -1.45, yawVel = 0, autoYaw = 0, targetYaw = null, pitch = 0, dolly = 1, dollyTarget = 1;
  let waveT = -1, nextWave = 3, ptrOn = false, holdT = null, focus = 0, focusOn = false, nextChain = 9;
  // A rabbit hole: one region lights the next, which lights the next.
  function chain(n) { const ks = Object.keys(A); let k = ks[Math.floor(Math.random() * ks.length)]; for (let i = 0; i < n; i++) { const nk = ks[Math.floor(Math.random() * ks.length)]; if (nk === k) continue; const a = A[k], b = A[nk], c = ZC[zone(nk)]; setTimeout(() => { burst(a, .16, .9); signal(a, b, .75, c); }, i * 520); k = nk; } }
  const api = {
    onPick: null,
    setNames(n) { Object.assign(names, n); },
    setState(st) {
      const key = JSON.stringify(st); if (key === stateKey) return; stateKey = key; floor.fill(0);
      for (const [k, c] of Object.entries(st.explored || {})) {
        if (!c || !A[k]) continue; const a = A[k], rad = .22, amt = Math.min(.42, .1 + .06 * c), r2 = rad * rad;
        for (let i = 0; i < NP; i++) { const dx = P[i * 3] - a.x, dy = P[i * 3 + 1] - a.y, dz = P[i * 3 + 2] - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < r2) { const v = amt * (1 - Math.sqrt(d2) / rad); if (v > floor[i]) floor[i] = v; } }
      }
      const L = (st.lit || []).slice(0, NMAX); ns.fill(0);
      L.forEach((t, i) => { const a = A[t.cat]; if (!a) return; const h1 = hash(t.id), h2 = hash(t.id + 'y'), h3 = hash(t.id + 'z'); np[i * 3] = a.x + (h1 - .5) * .16; np[i * 3 + 1] = a.y + (h2 - .5) * .14; np[i * 3 + 2] = a.z + (h3 - .5) * .16; const c = ZC[zone(t.cat)]; nc[i * 3] = c.r * .5 + .5; nc[i * 3 + 1] = c.g * .5 + .5; nc[i * 3 + 2] = c.b * .5 + .5; ns[i] = 9; nse[i] = h1; });
      ['position', 'aColor', 'aSize', 'aSeed'].forEach(n => ng.attributes[n].needsUpdate = true); hot = true;
    },
    /** The orchestrated moment: signals converge, the brain turns to the region, the region ignites. */
    fire(cat) {
      return new Promise(res => {
        const a = A[cat]; if (!a) return res(); showLabel(null);
        if (RM) { burst(a, .34, 1.4); faceRegion(cat); showLabel(cat, true); pick = cat; return setTimeout(res, 200); }
        const ks = Object.keys(A);
        for (let i = 0; i < 18; i++) setTimeout(() => { const p = rndPt(); burst(p, .13, .95); signal(p, a, .7 + Math.random() * .5, ZC[zone(ks[Math.floor(Math.random() * ks.length)])]); }, i * 50);
        setTimeout(() => faceRegion(cat), 380);
        dollyTarget = .84; waveT = 0; U.uWaveAmp.value = 1;
        setTimeout(() => { burst(a, .38, 1.7); for (let i = 0; i < 10; i++) { const p = rndPt(); signal(a, p, .9 + Math.random() * .6, ZC[zone(cat)]); } showLabel(cat, true); pick = cat; }, 1300);
        setTimeout(() => { dollyTarget = .92; res(); }, 1520);
      });
    },
    clear() { showLabel(null); pick = null; targetYaw = null; dollyTarget = 1; },
    pulse() { waveT = 0; },
    chain,
    onHold: null,
    destroy() { stop = true; renderer.dispose(); },
  };
  function faceRegion(cat) {
    const a = A[cat]; if (!a) return;
    let t = Math.atan2(-a.x, a.z); // rotation about Y that brings the region toward the camera (+z)
    const cur = yaw + autoYaw; while (t - cur > Math.PI) t -= 2 * Math.PI; while (t - cur < -Math.PI) t += 2 * Math.PI;
    targetYaw = t - autoYaw;
  }
  function showLabel(cat, picked, touch) {
    shown = cat; label.hidden = !cat; if (!cat) { label.classList.remove('pick', 'touch'); return; }
    const n = names[cat] || {};
    label.className = 'blabel z' + zone(cat) + (picked ? ' pick' : '') + (touch ? ' touch' : '');
    label.querySelector('b').textContent = n.cat || cat;
    label.querySelector('span').textContent = picked ? (n.region || '') : (n.region || '') + (n.extra ? '. ' + n.extra : '');
    const btn = label.querySelector('button');
    if (btn) { btn.hidden = !touch; btn.dataset.cat = cat; btn.textContent = 'Draw from ' + (n.short || n.cat || cat); }
  }

  // ---------- layout + interaction ----------
  let W = 1, H = 1, px = 0, py = 0, vis = true, stop = false;
  const baseR = () => (W / H < 1 ? 6.1 / Math.pow(W / H, .5) : W > 900 ? 5.1 : 5.4);
  function place() {
    const R = baseR() * dolly, el = .26;
    cam.position.set(0, Math.sin(el) * R, Math.cos(el) * R); cam.lookAt(0, W / H < 1 ? -.02 : -.08, 0);
    if (W / H < 1) cam.setViewOffset(W, H, 0, H * .17, W, H);
    else if (W > 900) cam.setViewOffset(W, H, -W * .17, H * .02, W, H);
    else cam.setViewOffset(W, H, 0, H * .1, W, H);
    cam.updateProjectionMatrix();
  }
  function resize() { W = host.clientWidth || 1; H = host.clientHeight || 1; renderer.setSize(W, H, false); cam.aspect = W / H; place(); U.uScale.value = Math.min(H, W * 1.3) * .019; }
  new ResizeObserver(resize).observe(host); resize();
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(host);
  const pv = new THREE.Vector3();
  const proj = a => { pv.copy(a).applyMatrix4(root.matrixWorld).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H, pv.z]; };
  const nearest = (x, y, maxd) => { let best = null, bd = maxd; for (const k in A) { const [sx, sy, sz] = proj(A[k]); if (sz > 1) continue; const d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = k; } } return best; };
  const ray = new THREE.Raycaster(), inv = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(0, -.05, 0), .88), hit = new THREE.Vector3();
  function pointerGlow(x, y) {
    ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, -(y / H) * 2 + 1), cam);
    if (ray.ray.intersectSphere(sph, hit)) { inv.copy(root.matrixWorld).invert(); U.uPtr.value.copy(hit).applyMatrix4(inv); ptrOn = true; } else ptrOn = false;
  }
  let down = null, dragging = false;
  const unhold = () => { clearTimeout(holdT); holdT = null; if (focusOn) { focusOn = false; dollyTarget = pick ? .92 : 1; if (api.onHold) api.onHold(false); } };
  host.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), yaw }; dragging = false; clearTimeout(holdT);
    if (!RM) holdT = setTimeout(() => { if (!down || dragging) return; focusOn = true; dollyTarget = .74; if (api.onHold) api.onHold(true); chain(5); }, 650); });
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    px = x / W - .5; py = y / H - .5;
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { dragging = true; targetYaw = null; if (!focusOn) { clearTimeout(holdT); holdT = null; } host.setPointerCapture && host.setPointerCapture(e.pointerId); }
      if (dragging) { const ny = down.yaw + dx / W * 3.2; yawVel = (ny - yaw) * 30; yaw = ny; }
    }
    pointerGlow(x, y);
    if (e.pointerType !== 'mouse') return;
    const best = nearest(x, y, 40);
    if (best !== hover) { hover = best; host.style.cursor = best ? 'pointer' : (dragging ? 'grabbing' : ''); if (!pick) showLabel(best, false); }
  });
  const end = e => {
    if (!down) return;
    const quick = performance.now() - down.t < 450 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10;
    const wasDrag = dragging, wasFocus = focusOn; down = null; dragging = false; unhold();
    if (wasDrag || wasFocus || !quick) return;
    const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const k = nearest(x, y, e.pointerType === 'mouse' ? 40 : 56);
    if (!k) { if (!pick) showLabel(null); return; }
    if (e.pointerType === 'mouse') { if (api.onPick) api.onPick(k); }
    else { pick = null; showLabel(k, false, true); burst(A[k], .24, .9); }
  };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', () => { down = null; dragging = false; unhold(); });
  host.addEventListener('pointerleave', () => { hover = null; ptrOn = false; host.style.cursor = ''; if (!pick && !label.classList.contains('touch')) showLabel(null); });

  if (!RM) for (let i = 0; i < 9; i++) setTimeout(() => { const z = -.9 + i * .22; burst(new THREE.Vector3(-.5, .2, z), .3, .55); burst(new THREE.Vector3(.5, .2, z), .3, .55); }, 200 + i * 120);

  let ambient = 0, tPrev = performance.now(), tAcc = 0;
  function frame() {
    if (stop) return; requestAnimationFrame(frame);
    if (!vis || document.hidden || !host.getClientRects().length) { tPrev = performance.now(); return; }
    const tn = performance.now(), dt = Math.min((tn - tPrev) / 1000, .05); tPrev = tn; tAcc += dt; const t = tAcc; U.uTime.value = t;
    // rotation: idle drift, drag with inertia, or easing to face a region
    if (!down) {
      if (targetYaw != null) { yaw += (targetYaw - yaw) * Math.min(1, dt * 3.2); yawVel = 0; }
      else { yaw += yawVel * dt; yawVel *= Math.pow(.06, dt); if (!RM) autoYaw += dt * .045; }
    }
    focus += ((focusOn ? 1 : 0) - focus) * Math.min(1, dt * 2.5);
    if (focusOn) { autoYaw += dt * .22; if (Math.random() < dt * 9) { const a = rndPt(), b = rndPt(); signal(a, b, .55 + Math.random() * .4, ZC[a.x < -.2 ? 'L' : a.x > .2 ? 'R' : 'B']); } }
    if (!RM) { const br = 1 + .012 * Math.sin(t * .85) + focus * .025; root.scale.setScalar(br); if ((nextChain -= dt) < 0) { nextChain = 16 + Math.random() * 14; chain(3 + Math.floor(Math.random() * 3)); } }
    root.rotation.y = yaw + autoYaw + px * .25; root.rotation.x = py * .12 + pitch - focus * .08;
    dolly += (dollyTarget - dolly) * Math.min(1, dt * 2.2); place();
    // thought wave front to back
    if (!RM) { nextWave -= dt; if (nextWave < 0 && waveT < 0) { waveT = 0; nextWave = 7 + Math.random() * 5; } }
    if (waveT >= 0) { waveT += dt / 2.4; U.uWaveZ.value = -1.15 + waveT * 2.4; U.uWaveAmp.value = Math.sin(Math.min(1, waveT) * Math.PI) * .9; if (waveT > 1) { waveT = -1; U.uWaveAmp.value = 0; } }
    U.uPtrAmp.value += ((ptrOn || focusOn ? 1 : 0) - U.uPtrAmp.value) * Math.min(1, dt * 6);
    webMat.opacity = .09 + focus * .12;
    stars.rotation.y = t * .006 + px * .05; stars.rotation.x = py * .03;
    if (!RM && (ambient -= dt) < 0) { ambient = .22 + Math.random() * .6; const a = rndPt(), b = rndPt(); if (a.distanceTo(b) > .35) signal(a, b, 1 + Math.random(), ZC[a.x < -.2 ? 'L' : a.x > .2 ? 'R' : 'B']); }
    if ((hover || pick || shown) && t - lastBump > .3) { lastBump = t; const k = pick || hover || shown; if (A[k]) burst(A[k], pick ? .3 : .24, pick ? .95 : .75); }
    for (let i = 0; i < SIG; i++) {
      const g = sigs[i];
      for (let k = 0; k < TR; k++) {
        const j = i * TR + k; if (!g.on) { ss[j] = 0; continue; }
        const tt = Math.max(0, Math.min(1, g.t - k * .012)), u = 1 - tt;
        sp[j * 3] = u * u * g.a.x + 2 * u * tt * g.c.x + tt * tt * g.b.x; sp[j * 3 + 1] = u * u * g.a.y + 2 * u * tt * g.c.y + tt * tt * g.b.y; sp[j * 3 + 2] = u * u * g.a.z + 2 * u * tt * g.c.z + tt * tt * g.b.z;
        sc[j * 3] = g.col.r; sc[j * 3 + 1] = g.col.g; sc[j * 3 + 2] = g.col.b; ss[j] = (TR - k) * .22 + .7;
      }
      if (g.on) { g.t += dt / g.d; if (g.t > 1 + TR * .012) { g.on = false; burst(g.b, .1, .7); } }
    }
    ['position', 'aColor', 'aSize'].forEach(n => sg.attributes[n].needsUpdate = true);
    if (hot) { let any = false; const dec = Math.pow(.25, dt); for (let i = 0; i < NP; i++) { const h = heat[i] * dec; heat[i] = h < floor[i] ? floor[i] : h; if (heat[i] > floor[i] + .003) any = true; } hAttr.needsUpdate = true; hot = any; }
    if (shown && A[shown]) { const [sx, sy] = proj(A[shown]); const lw = label.offsetWidth + 40, lh = label.offsetHeight; const x = Math.max(8, Math.min(W - lw, sx)), y = Math.max(70, Math.min(H - lh - 40, sy)); label.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; label.classList.toggle('flip', x < sx - 2); }
    renderer.render(scene, cam);
  }
  frame();
  return api;
}
