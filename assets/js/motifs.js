// Topic motifs: a small animated drawing for every topic, made in the browser from the
// topic's subject and the words in its title. No AI, no network. The same topic always
// gets the same drawing, and two topics in one subject still look different.

export const FAMILY = {
  math: 'grid', eng: 'circuit', media: 'wave', city: 'contour', myth: 'spiral', fashion: 'lines', vgame: 'cells',
  sci: 'orbit', tech: 'circuit', hist: 'strata', india: 'strata', odd: 'spiral',
  econ: 'flow', biz: 'flow', net: 'network', soc: 'network', pol: 'network', geo: 'contour',
  music: 'wave', lang: 'wave', lit: 'lines', eco: 'bloom', food: 'bloom', body: 'cells',
  law: 'grid', art: 'grid', travel: 'contour', photo: 'lens', film: 'lens',
  phil: 'ripple', psych: 'ripple', sport: 'arc', games: 'arc',
};
export const ZONE = { math: 'L', eng: 'L', fashion: 'R', vgame: 'R', econ: 'L', biz: 'L', pol: 'L', law: 'L', lang: 'L', tech: 'L', sci: 'L', geo: 'L', body: 'L', art: 'R', photo: 'R', film: 'R', music: 'R', lit: 'R', food: 'R', travel: 'R' };
const ZC = { L: ['#7fd4ff', '#b6e8ff', '#4aa3e8'], R: ['#f26db8', '#ffb3dc', '#c94a9a'], B: ['#ffd36e', '#ffe9b0', '#e9a93a'] };

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function prng(seed) { let a = seed || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f = n => Math.round(n * 10) / 10;

const VERBS = new Set('survives survive changed change changes became become becomes makes make made matters matter works work worked won lost keeps keep kept rewired broke went goes gets got took takes shows show shaped shapes explain explains explained means mean meant think thinks found finds failed fail failing came comes went really actually still'.split(' '));
const STOP = new Set('everyone everything someone something nothing people world today always never ever the a an of and or in on to for why how what does do did is are was were be with from into its it as at by this that their his her who when which actually really modern new so than then them they has have had not no vs versus about after before still most more our your you can will would could should just only also very much many some any each every other such between across over under through behind around beyond while where there these those'.split(' '));

/** Up to n distinctive words from the title (and hook), for the keyword chips. */
export function keywords(t, n = 3) {
  const words = String(t.title || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9' -]/g, ' ').split(/\s+/)
    .map(w => w.replace(/^'+|'+$/g, '').replace(/'s$/i, '')).filter(w => w.length > 3 && !STOP.has(w.toLowerCase()));
  const seen = new Set(), out = [], hook = String(t.hook || '').toLowerCase();
  // Names and places first, then words the description repeats, then the longest. Skip verbs.
  const ranked = words.filter(w => !VERBS.has(w.toLowerCase())).map((w, i) => ({ w, s: (/^[A-Z0-9]/.test(w) && i > 0 ? 3 : 0) + (hook.includes(w.toLowerCase().slice(0, 5)) ? 1.5 : 0) + Math.min(w.length, 12) / 4 }))
    .sort((a, b) => b.s - a.s);
  for (const { w } of ranked) { const k = w.toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push(w); if (out.length >= n) break; }
  return out;
}

/**
 * SVG markup for a topic. opts.size: 'hero' | 'card' | 'thumb'. Thumbs are static.
 * Every number comes from the topic's own hash, so it is stable across devices.
 */
export function motif(t, opts = {}) {
  const size = opts.size || 'card';
  const fam = FAMILY[t.cat] || 'ripple';
  const zone = ZONE[t.cat] || 'B';
  const [c1, c2, c3] = ZC[zone];
  const h = hash((t.id || t.title || 'x') + '|' + (t.title || ''));
  const R = prng(h);
  const W = 400, H = 240;
  const anim = size !== 'thumb';
  const sp = (a, b) => f(a + R() * (b - a)); // seconds
  const body = (GEN[fam] || GEN.ripple)({ R, W, H, c1, c2, c3, anim, sp, h });
  const id = 'm' + (h % 1e8).toString(36);
  return `<svg class="motif motif-${fam} ${anim ? 'is-live' : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><radialGradient id="${id}g" cx="${f(30 + R() * 40)}%" cy="${f(30 + R() * 40)}%" r="75%"><stop offset="0" stop-color="${c1}" stop-opacity=".22"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id}g)"/>${body}</svg>`;
}

const st = (anim, name, dur, delay = 0, timing = 'ease-in-out') => anim ? ` style="animation:${name} ${dur}s ${timing} ${-f(delay)}s infinite"` : '';

const GEN = {
  orbit({ R, W, H, c1, c2, c3, anim, sp }) {
    const cx = W * (.35 + R() * .3), cy = H * (.4 + R() * .2), n = 3 + Math.floor(R() * 3); let s = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(8 + R() * 8)}" fill="${c2}" opacity=".9"/>`;
    for (let i = 0; i < n; i++) {
      const rx = 40 + i * (22 + R() * 16), ry = rx * (.35 + R() * .3), rot = f(R() * 180), d = sp(14, 40) * (i + 1) * .6;
      s += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot})"><ellipse rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${i % 2 ? c1 : c3}" stroke-opacity=".45" stroke-width="1"/>`;
      s += `<g${st(anim, 'mo-spin', d, R() * d, 'linear')}><circle cx="${f(rx)}" cy="0" r="${f(3 + R() * 3)}" fill="${c2}" transform="scale(1 ${f(ry / rx)})"/></g></g>`;
    }
    return s;
  },
  circuit({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = '', paths = 6 + Math.floor(R() * 5);
    for (let i = 0; i < paths; i++) {
      let x = f(R() * W), y = f(R() * H), d = `M${x} ${y}`;
      for (let k = 0; k < 4; k++) { if (k % 2) y = f(Math.max(10, Math.min(H - 10, y + (R() - .5) * 140))); else x = f(Math.max(10, Math.min(W - 10, x + (R() - .5) * 220))); d += ` L${x} ${y}`; }
      const L = 600;
      s += `<path d="${d}" fill="none" stroke="${i % 3 ? c1 : c3}" stroke-opacity=".5" stroke-width="1.2"/>`;
      s += `<path d="${d}" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 ${L}"${st(anim, 'mo-dash', sp(3, 7), R() * 6, 'linear')}/>`;
      s += `<rect x="${f(x - 4)}" y="${f(y - 4)}" width="8" height="8" fill="${c2}" opacity=".8"/>`;
    }
    return s;
  },
  strata({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = ''; const n = 6 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) {
      const y = H * (i + 1) / (n + 1), amp = 6 + R() * 18, ph = R() * 6.28; let d = `M-20 ${f(y)}`;
      for (let x = -20; x <= W + 40; x += 40) d += ` Q${f(x + 20)} ${f(y + Math.sin(x / 60 + ph) * amp)} ${f(x + 40)} ${f(y)}`;
      s += `<path d="${d}" fill="none" stroke="${[c1, c3, c2][i % 3]}" stroke-opacity="${f(.25 + .5 * i / n)}" stroke-width="${f(1 + R() * 2)}"${st(anim, 'mo-drift', sp(8, 18), R() * 10, 'ease-in-out alternate')}/>`;
    }
    for (let i = 0; i < 5; i++) s += `<circle cx="${f(R() * W)}" cy="${f(H * (.2 + R() * .7))}" r="${f(2 + R() * 3)}" fill="${c2}" opacity=".7"/>`;
    return s;
  },
  spiral({ R, W, H, c1, c2, c3, anim, sp }) {
    const cx = W * (.3 + R() * .4), cy = H * .5, turns = 3 + R() * 2, k = 4 + R() * 3; let d = '';
    for (let a = 0; a < turns * 6.283; a += .12) { const r = k * a; d += (d ? ' L' : 'M') + f(cx + Math.cos(a) * r) + ' ' + f(cy + Math.sin(a) * r * .8); }
    return `<g${st(anim, 'mo-spin', sp(30, 60), 0, 'linear')} transform-origin="${f(cx)} ${f(cy)}"><path d="${d}" fill="none" stroke="${c1}" stroke-opacity=".6" stroke-width="1.4"/></g>`
      + `<circle cx="${f(cx)}" cy="${f(cy)}" r="5" fill="${c2}"${st(anim, 'mo-pulse', sp(2, 4))}/>`
      + Array.from({ length: 7 }, () => `<circle cx="${f(R() * W)}" cy="${f(R() * H)}" r="${f(1 + R() * 2)}" fill="${c3}" opacity=".7"/>`).join('');
  },
  flow({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = ''; const n = 9 + Math.floor(R() * 6), bw = W / n;
    for (let i = 0; i < n; i++) {
      const bh = H * (.15 + R() * .6);
      s += `<rect x="${f(i * bw + bw * .2)}" y="${f(H - bh)}" width="${f(bw * .6)}" height="${f(bh)}" rx="2" fill="${i % 4 === 0 ? c3 : c1}" fill-opacity=".35" class="mo-bar"${anim ? ` style="transform-origin:50% 100%;transform-box:fill-box;animation:mo-grow ${sp(3, 6)}s ease-in-out ${-f(R() * 5)}s infinite alternate"` : ''}/>`;
    }
    let d = '', y = H * (.5 + R() * .3);
    for (let x = 0; x <= W; x += W / 14) { y = Math.max(20, Math.min(H - 20, y + (R() - .52) * 50)); d += (d ? ' L' : 'M') + f(x) + ' ' + f(y); }
    s += `<path d="${d}" fill="none" stroke="${c2}" stroke-width="2.2" stroke-linejoin="round" stroke-dasharray="900" ${anim ? `style="animation:mo-draw ${sp(5, 9)}s ease-in-out infinite alternate"` : ''}/>`;
    return s;
  },
  network({ R, W, H, c1, c2, c3, anim, sp }) {
    const n = 9 + Math.floor(R() * 7), pts = Array.from({ length: n }, () => [f(20 + R() * (W - 40)), f(20 + R() * (H - 40))]); let s = '';
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < 120 && R() < .7) s += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="${c1}" stroke-opacity="${f(.15 + R() * .35)}"/>`; }
    pts.forEach((p, i) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="${f(2.5 + R() * 4)}" fill="${i % 4 ? c1 : c2}"${st(anim, 'mo-pulse', sp(2, 5), R() * 4)}/>`; });
    return s;
  },
  contour({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = ''; const cx = W * (.3 + R() * .4), cy = H * (.35 + R() * .3);
    for (let i = 1; i < 9; i++) {
      let d = ''; const r0 = i * (14 + R() * 6);
      for (let a = 0; a <= 6.3; a += .35) { const r = r0 * (1 + .18 * Math.sin(a * 3 + i)); d += (d ? ' L' : 'M') + f(cx + Math.cos(a) * r * 1.5) + ' ' + f(cy + Math.sin(a) * r); }
      s += `<path d="${d}Z" fill="none" stroke="${i % 3 ? c1 : c3}" stroke-opacity="${f(.55 - i * .04)}" stroke-width="1"${st(anim, 'mo-breathe', sp(6, 12), i * .4)} transform-origin="${f(cx)} ${f(cy)}"/>`;
    }
    s += `<path d="M${f(cx)} ${f(cy - 9)} l6 14 h-12z" fill="${c2}"/>`;
    return s;
  },
  wave({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = ''; const n = 3 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) {
      const amp = 14 + R() * 34, fr = 1.5 + R() * 3, y = H * (.3 + .4 * i / n); let d = `M-200 ${f(y)}`;
      for (let x = -200; x <= W + 200; x += 8) d += ` L${x} ${f(y + Math.sin(x / W * fr * 6.283) * amp)}`;
      s += `<path d="${d}" fill="none" stroke="${[c1, c2, c3][i % 3]}" stroke-opacity="${f(.4 + .2 * i)}" stroke-width="${f(1.2 + R() * 1.6)}"${st(anim, 'mo-slide', sp(5, 11), R() * 8, 'linear')}/>`;
    }
    return s;
  },
  lines({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = ''; const n = 7 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) {
      const y = 30 + i * ((H - 60) / n), w = W * (.3 + R() * .55), x = 40;
      s += `<rect x="${x}" y="${f(y)}" width="${f(w)}" height="3" rx="1.5" fill="${i === 2 ? c2 : c1}" fill-opacity="${i === 2 ? .9 : .35}"${anim ? ` style="transform-origin:0 50%;transform-box:fill-box;animation:mo-type ${sp(4, 8)}s ease-out ${-f(i * .5)}s infinite"` : ''}/>`;
    }
    s += `<path d="M${f(W * .82)} 40 q 20 60 0 160" fill="none" stroke="${c3}" stroke-width="1.5" stroke-opacity=".6"/>`;
    return s;
  },
  bloom({ R, W, H, c1, c2, c3, anim, sp }) {
    const cx = W * (.3 + R() * .4), cy = H * .52, n = 6 + Math.floor(R() * 7), len = 50 + R() * 40; let s = '';
    for (let i = 0; i < n; i++) {
      const a = 360 * i / n;
      s += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(a)})"><ellipse cx="${f(len / 2)}" cy="0" rx="${f(len / 2)}" ry="${f(8 + R() * 10)}" fill="${i % 2 ? c1 : c3}" fill-opacity=".28" stroke="${c1}" stroke-opacity=".5"${anim ? ` style="transform-origin:0 0;animation:mo-open ${sp(4, 7)}s ease-in-out ${-f(i * .3)}s infinite alternate"` : ''}/></g>`;
    }
    return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(7 + R() * 6)}" fill="${c2}"/>`;
  },
  cells({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const x = f(R() * W), y = f(R() * H), r = f(14 + R() * 26);
      s += `<g${st(anim, 'mo-float', sp(6, 12), R() * 8, 'ease-in-out alternate')}><circle cx="${x}" cy="${y}" r="${r}" fill="${c1}" fill-opacity=".12" stroke="${i % 3 ? c1 : c3}" stroke-opacity=".5"/><circle cx="${f(+x + r * .2)}" cy="${f(+y - r * .15)}" r="${f(r * .28)}" fill="${c2}" fill-opacity=".6"/></g>`;
    }
    return s;
  },
  grid({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = ''; const g = 28 + Math.floor(R() * 16);
    for (let x = g / 2; x < W; x += g) s += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${H}" stroke="${c1}" stroke-opacity=".14"/>`;
    for (let y = g / 2; y < H; y += g) s += `<line x1="0" y1="${f(y)}" x2="${W}" y2="${f(y)}" stroke="${c1}" stroke-opacity=".14"/>`;
    for (let i = 0; i < 7; i++) {
      const x = f(g / 2 + Math.floor(R() * (W / g)) * g), y = f(g / 2 + Math.floor(R() * (H / g)) * g), w = g * (1 + Math.floor(R() * 3)), hh = g * (1 + Math.floor(R() * 2));
      s += `<rect x="${x}" y="${y}" width="${f(w)}" height="${f(hh)}" fill="${[c1, c3, c2][i % 3]}" fill-opacity=".22" stroke="${c1}" stroke-opacity=".6"${st(anim, 'mo-blink', sp(3, 7), R() * 6)}/>`;
    }
    return s;
  },
  lens({ R, W, H, c1, c2, c3, anim, sp }) {
    const cx = W * (.35 + R() * .3), cy = H * .5, r = 70 + R() * 20, n = 6 + Math.floor(R() * 3); let s = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${c1}" stroke-opacity=".5"/>`;
    let blades = '';
    for (let i = 0; i < n; i++) { const a = i * 6.283 / n; blades += `<path d="M0 0 L${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)} A${f(r)} ${f(r)} 0 0 1 ${f(Math.cos(a + 6.283 / n) * r)} ${f(Math.sin(a + 6.283 / n) * r)}Z" fill="${i % 2 ? c1 : c3}" fill-opacity=".16" stroke="${c1}" stroke-opacity=".35"/>`; }
    s += `<g transform="translate(${f(cx)} ${f(cy)})"><g${st(anim, 'mo-iris', sp(6, 10), 0)}>${blades}</g><circle r="${f(r * .25)}" fill="${c2}" fill-opacity=".5"/></g>`;
    s += `<rect x="${f(W * .72)}" y="${f(H * .2)}" width="${f(W * .2)}" height="${f(H * .6)}" fill="none" stroke="${c3}" stroke-opacity=".5"/>`;
    return s;
  },
  ripple({ R, W, H, c1, c2, c3, anim, sp }) {
    const cx = W * (.3 + R() * .4), cy = H * (.4 + R() * .2), d = sp(4, 7); let s = '';
    for (let i = 0; i < 5; i++) s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(20 + i * 30)}" fill="none" stroke="${i % 2 ? c1 : c3}" stroke-width="1.2"${anim ? ` style="transform-origin:${f(cx)}px ${f(cy)}px;animation:mo-ripple ${d}s ease-out ${-f(i * d / 5)}s infinite"` : ` stroke-opacity="${f(.6 - i * .1)}"`}/>`;
    return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="6" fill="${c2}"/>`;
  },
  arc({ R, W, H, c1, c2, c3, anim, sp }) {
    let s = `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" rx="10" fill="none" stroke="${c1}" stroke-opacity=".25"/><line x1="${W / 2}" y1="20" x2="${W / 2}" y2="${H - 20}" stroke="${c1}" stroke-opacity=".25"/><circle cx="${W / 2}" cy="${H / 2}" r="30" fill="none" stroke="${c1}" stroke-opacity=".25"/>`;
    for (let i = 0; i < 3; i++) {
      const x1 = f(40 + R() * 120), y1 = f(40 + R() * (H - 80)), x2 = f(W - 40 - R() * 120), y2 = f(40 + R() * (H - 80)), cy = f(-40 + R() * 80);
      const d = `M${x1} ${y1} Q${f((+x1 + +x2) / 2)} ${cy} ${x2} ${y2}`;
      s += `<path d="${d}" fill="none" stroke="${i ? c3 : c2}" stroke-width="1.6" stroke-dasharray="4 6" stroke-opacity=".6"/>`;
      s += anim ? `<circle r="4.5" fill="${c2}"><animateMotion dur="${sp(2.5, 5)}s" repeatCount="indefinite" path="${d}" begin="${-f(R() * 3)}s"/></circle>` : `<circle cx="${x2}" cy="${y2}" r="4.5" fill="${c2}"/>`;
    }
    return s;
  },
};
