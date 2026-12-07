// A research pack: the checked reading plan and overview for one topic. It holds no personal
// data, so one person's research can serve everyone. Shared by the API and the tests.
const s = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '';
const KINDS = ['watch', 'read', 'listen'], PHASES = ['context', 'investigate', 'pushback', 'consolidate'];
export const validTopicId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,90}$/.test(id);
export function cleanPack(p) {
  if (!p || typeof p !== 'object') return null;
  const mats = (Array.isArray(p.materials) ? p.materials : []).slice(0, 10).map(m => {
    if (!m || typeof m !== 'object') return null;
    const url = s(m.url, 500); if (!/^https:\/\/[^\s/$.?#].[^\s]*$/i.test(url)) return null;
    return { kind: KINDS.includes(m.kind) ? m.kind : 'read', title: s(m.title, 200) || url, url, site: s(m.site, 80), minutes: Math.max(1, Math.min(180, Math.round(+m.minutes || 10))), phase: PHASES.includes(m.phase) ? m.phase : 'investigate', why: s(m.why, 300), covers: s(m.covers, 300), ok: m.ok === true ? true : 'maybe', paywall: m.paywall === true };
  }).filter(Boolean);
  const o = p.overview && typeof p.overview === 'object' ? p.overview : {};
  const arr = (a, n) => Array.isArray(a) ? a.slice(0, n) : [];
  const overview = {
    summary: s(o.summary, 1500),
    know: arr(o.know, 8).map(x => s(x, 300)).filter(Boolean),
    timeline: arr(o.timeline, 10).map(x => x && ({ when: s(x.when, 40), what: s(x.what, 220) })).filter(x => x && x.when && x.what),
    debates: arr(o.debates, 4).map(x => x && ({ view: s(x.view, 80), case: s(x.case, 400) })).filter(x => x && x.view && x.case),
    terms: arr(o.terms, 8).map(x => x && ({ term: s(x.term, 60), meaning: s(x.meaning, 220) })).filter(x => x && x.term && x.meaning),
  };
  if (mats.length < 2 || !overview.summary) return null;
  return { materials: mats, overview, tags: arr(p.tags, 5).map(t => s(t, 40)).filter(Boolean), by: s(p.by, 60) || 'AI', searched: p.searched === true };
}
