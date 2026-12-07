// Bring-your-own-key AI. Requests go straight from the browser to the provider.
// OMNIVORE's server never sees the key, the prompt or the answer.

export const PROVIDERS = {
  gemini: {
    name: 'Gemini', by: 'Google', keyUrl: 'https://aistudio.google.com/app/apikey', keyHint: 'Paste your Gemini API key',
    steps: ['Sign in with your Google account', 'Press "Create API key"', 'Copy the key and paste it below'],
    cost: 'Free tier available. No card needed.',
    privacy: 'On Gemini’s free tier, Google’s terms let it use what you send to improve its products, and people at Google may review it. OMNIVORE sends topic titles, and your notes only when you ask for a quiz or feedback.',
  },
  anthropic: {
    name: 'Claude', by: 'Anthropic', keyUrl: 'https://platform.claude.com/settings/keys', keyHint: 'Paste your Claude API key',
    steps: ['Sign in to the Claude Console', 'Add credit under Billing (pay as you go)', 'Create a key under Settings, API keys, then paste it below'],
    cost: 'Pay as you go. A research brief costs about a cent.',
    privacy: 'Anthropic doesn’t train on API traffic by default. Requests are billed to your Console account.',
  },
  openai: {
    name: 'ChatGPT', by: 'OpenAI', keyUrl: 'https://platform.openai.com/api-keys', keyHint: 'Paste your OpenAI API key',
    steps: ['Sign in to the OpenAI Platform (separate from a ChatGPT Plus plan)', 'Add credit under Billing', 'Create a secret key and paste it below'],
    cost: 'Pay as you go. A research brief costs about a cent.',
    privacy: 'OpenAI doesn’t train on API traffic by default. Requests are billed to your Platform account.',
  },
};
export const ORDER = ['gemini', 'anthropic', 'openai'];

/** Tidies a pasted key (spaces, quotes, a pasted "KEY=" prefix). Format is never enforced:
 *  providers change key formats, so the provider itself decides whether a key works. */
export function cleanKey(raw) {
  let k = String(raw || '').trim().replace(/^["'`]+|["'`]+$/g, '');
  k = k.replace(/^[A-Z_]*API_KEY\s*[=:]\s*/i, '').replace(/^Bearer\s+/i, '').trim();
  return k;
}
/** Only rejects input that cannot be a key at all; returns an error message or ''. */
export function keyProblem(k) {
  if (!k) return 'Paste your key first.';
  if (/\s/.test(k)) return 'That has spaces or line breaks in it. Copy the key again, on its own.';
  if (k.length < 16) return 'That looks too short to be a key. Copy the whole key.';
  if (k.length > 400) return 'That looks too long to be a key. Copy just the key.';
  return '';
}

export class AIError extends Error {
  constructor(code, message, status, extra) { super(message); this.code = code; this.status = status; Object.assign(this, extra || {}); }
}

/** Reads a provider's error body: which limit was hit, for which model, and when to retry. */
export function quotaInfo(text) {
  let j = null; try { j = JSON.parse(text); } catch {}
  const err = (j && j.error) || {}, msg = String(err.message || text || '');
  const info = { msg: msg.slice(0, 600), retryAfter: 0, kind: '', model: '', limit: null, metric: '' };
  for (const d of Array.isArray(err.details) ? err.details : []) {
    if (/RetryInfo/.test(d['@type'] || '') && d.retryDelay) info.retryAfter = Math.ceil(parseFloat(d.retryDelay) || 0);
    for (const v of (d.violations || [])) {
      const id = String(v.quotaId || ''), m = String(v.quotaMetric || '');
      info.metric = info.metric || m;
      if (v.quotaDimensions && v.quotaDimensions.model) info.model = v.quotaDimensions.model;
      if (v.quotaValue != null) info.limit = +v.quotaValue;
      const k = /PerDay/i.test(id) ? 'day' : /PerMinute/i.test(id) ? 'minute' : '';
      if (k && (!info.kind || k === 'day')) info.kind = k;
      if (/search|grounding/i.test(id + m)) info.kind = 'search';
    }
  }
  const lm = msg.match(/limit:\s*(\d+)/); if (lm && info.limit == null) info.limit = +lm[1];
  const mm = msg.match(/model:\s*([\w.\-]+)/); if (mm && !info.model) info.model = mm[1].replace(/[.\-]+$/, '');
  const rm = msg.match(/retry in ([\d.]+)s/i); if (rm && !info.retryAfter) info.retryAfter = Math.ceil(+rm[1]);
  if (!info.kind) info.kind = /per ?day|daily/i.test(msg) ? 'day' : /per ?minute/i.test(msg) ? 'minute' : '';
  // Gemini's generic quota message mentions billing too, so only an explicit code or credit wording counts.
  if (/insufficient_quota/.test(String(err.code || '') + String(err.type || '')) || /credit balance is too low|insufficient_quota/i.test(msg)) info.kind = 'credit';
  return info;
}

function friendly(provider, status, text, model) {
  const n = PROVIDERS[provider].name;
  if (status === 401 || status === 403) return new AIError('bad_key', `${n} rejected the key. Check it, or create a new one.`, status);
  if (status === 404) return new AIError('model', `${n} doesn’t offer that model to your key. Pick another model in Settings.`, status);
  if (status === 429) {
    const q = quotaInfo(text), m = q.model || model || 'this model', extra = { quota: q, retryAfter: q.retryAfter, model: m };
    if (q.limit === 0) return new AIError('no_free_quota', `${m} isn’t included in your ${n} plan (its limit is 0). Choose Gemini 2.5 Flash or Flash-Lite in Settings, or turn on billing for the key’s project.`, status, extra);
    if (q.kind === 'credit') return new AIError('billing', `${n} says the account has no credit left. Add credit or check the project the key belongs to.`, status, extra);
    if (q.kind === 'search') return new AIError('search_quota', `${n} has used up today’s web-search allowance for ${m}. Plans will be built without live search until it resets.`, status, extra);
    if (q.kind === 'day') return new AIError('quota_day', `${m} has reached its daily request limit${q.limit ? ` (${q.limit} a day)` : ''}. It resets at midnight Pacific time (1:30 pm in India). Other models have separate limits.`, status, extra);
    return new AIError('rate_minute', `${n} is limiting requests per minute for ${m}${q.retryAfter ? `. Ready again in about ${q.retryAfter} seconds` : '. Wait a minute and try again'}.`, status, extra);
  }
  if (status === 400 && /credit|billing|balance/i.test(text)) return new AIError('billing', `${n} needs credit on your account before it will answer.`, status);
  if (status === 400) return new AIError('bad_request', `${n} couldn’t handle that request. Try another model.`, status);
  if (status === 503 || status === 529) return new AIError('busy', `${n} is overloaded right now. Try again shortly.`, status);
  if (status >= 500) return new AIError('busy', `${n} is busy right now. Try again shortly.`, status);
  return new AIError('failed', `${n} didn’t answer (error ${status}).`, status);
}

/* Pacing: at most two requests in flight per provider, spaced out, so the app never
   bursts past a free tier's per-minute limit on its own. */
const LANES = {};
async function slot(p) {
  const L = LANES[p] || (LANES[p] = { busy: 0, last: 0, q: [] });
  if (L.busy >= 2) await new Promise(r => L.q.push(r));
  L.busy++;
  const gap = 900 - (Date.now() - L.last); if (gap > 0) await new Promise(r => setTimeout(r, gap));
  L.last = Date.now();
  return () => { L.busy--; const n = L.q.shift(); if (n) n(); };
}
/** A small log of recent calls on this device, for the AI health panel. */
export const LOG = [];
export let onLog = null;
export function setOnLog(fn) { onLog = fn; }
const sleep = (ms, signal) => new Promise((res, rej) => { const t = setTimeout(res, ms); if (signal) signal.addEventListener('abort', () => { clearTimeout(t); rej(new AIError('cancelled', 'Stopped.')); }, { once: true }); });

async function call(provider, url, init, timeoutMs = 90000, outerSignal, model) {
  for (let attempt = 0; ; attempt++) {
    const done = await slot(provider), t0 = Date.now(); let released = false;
    try { const j = await once(provider, url, init, timeoutMs, outerSignal, model); rec(provider, model, t0, ''); return j; }
    catch (e) {
      rec(provider, model, t0, e.code, e.message);
      // Only short waits here: longer limits are handled by switching models, never by making you wait.
      const wait = e.code === 'rate_minute' ? (e.retryAfter || 99) : e.code === 'busy' ? 3 : 0;
      if (attempt === 0 && wait && wait <= 8) { released = true; done(); await sleep(wait * 1000, outerSignal); continue; }
      throw e;
    } finally { if (!released) done(); }
  }
}
function rec(p, model, t0, code, msg) { LOG.unshift({ at: Date.now(), p, model: model || '', ms: Date.now() - t0, code, msg: code ? String(msg || '').slice(0, 300) : '' }); LOG.length = Math.min(LOG.length, 60); if (onLog) try { onLog(LOG[0]); } catch {} }

async function once(provider, url, init, timeoutMs, outerSignal, model) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  if (outerSignal) outerSignal.addEventListener('abort', () => ctl.abort(), { once: true });
  let res;
  try {
    res = await fetch(url, { ...init, signal: ctl.signal, referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store' });
  } catch (e) {
    clearTimeout(t);
    if (outerSignal && outerSignal.aborted) throw new AIError('cancelled', 'Stopped.');
    if (ctl.signal.aborted) throw new AIError('timeout', `${PROVIDERS[provider].name} took too long to answer. Try again.`);
    throw new AIError('network', `Couldn’t reach ${PROVIDERS[provider].name}. Check your connection.`);
  }
  clearTimeout(t);
  if (!res.ok) { let txt = ''; try { txt = await res.text(); } catch {} throw friendly(provider, res.status, txt, model); }
  return res.json();
}

const headersFor = (p, key) => p === 'gemini' ? { 'x-goog-api-key': key, 'Content-Type': 'application/json' }
  : p === 'anthropic' ? { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'Content-Type': 'application/json' }
  : { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };

/** Lists models this key can use, newest and most suitable first. Also proves the key works. */
export async function listModels(p, key) {
  const h = headersFor(p, key); delete h['Content-Type'];
  let list = [];
  if (p === 'gemini') {
    const j = await call(p, 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: h }, 20000);
    list = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /^models\/gemini/.test(m.name)
      && !/(embed|aqa|imagen|tts|image|audio|live|robotics|computer-use|native|learnlm|exp-\d{4})/i.test(m.name))
      .map(m => ({ id: m.name.replace(/^models\//, ''), label: m.displayName || m.name.replace(/^models\//, '') }));
  } else if (p === 'anthropic') {
    const j = await call(p, 'https://api.anthropic.com/v1/models?limit=100', { headers: h }, 20000);
    list = (j.data || []).filter(m => /^claude/.test(m.id)).map(m => ({ id: m.id, label: m.display_name || m.id, at: m.created_at }));
  } else {
    const j = await call(p, 'https://api.openai.com/v1/models', { headers: h }, 20000);
    list = (j.data || []).filter(m => /^(gpt-|o\d|chatgpt-)/.test(m.id) && !/(audio|realtime|tts|transcribe|image|embedding|search|instruct|codex|moderation|dall|whisper|-\d{4}-\d{2}-\d{2}$|0[0-9]{3}$)/.test(m.id))
      .map(m => ({ id: m.id, label: m.id, at: m.created }));
  }
  const seen = new Set();
  list = list.filter(m => !seen.has(m.id) && seen.add(m.id));
  return list.sort((a, b) => score(p, b.id) - score(p, a.id) || String(b.at || '').localeCompare(String(a.at || '')));
}

/** Higher is better as a default: capable, quick and inexpensive for short JSON briefs. */
function score(p, id) {
  const v = (id.match(/(\d+(?:[.-]\d+)?)/) || [0, '0'])[1].replace('-', '.');
  let s = parseFloat(v) || 0;
  if (/preview|experimental|exp\b/i.test(id)) s -= 1.5;
  if (p === 'gemini') { if (/flash/.test(id) && !/lite/.test(id)) s += 4; else if (/lite/.test(id)) s += 2; else if (/pro/.test(id)) s += 1; if (/latest/.test(id)) s += .5; }
  if (p === 'anthropic') { if (/sonnet/.test(id)) s += 4; else if (/haiku/.test(id)) s += 2.5; else if (/opus/.test(id)) s += 1; }
  if (p === 'openai') { if (/mini/.test(id) && !/nano/.test(id)) s += 4; else if (/nano/.test(id)) s += 1.5; if (/^o\d/.test(id)) s -= 2; if (/chatgpt-/.test(id)) s -= 3; }
  return s;
}

/** The fastest sensible model on this key, for outlines, quizzes and feedback. */
export function pickFast(p, models) {
  const ids = (models || []).map(m => m.id);
  const ver = id => parseFloat((id.match(/(\d+(?:\.\d+)?)/) || [0, '0'])[1]) || 0;
  const stable = id => !/(preview|exp|experimental)/i.test(id);
  const rank = (re, bad) => ids.filter(id => re.test(id) && !(bad && bad.test(id))).sort((a, b) => (stable(b) - stable(a)) || ver(b) - ver(a))[0];
  if (p === 'gemini') return rank(/flash-lite/) || rank(/flash/, /thinking|image|live|tts/) || ids[0] || '';
  if (p === 'anthropic') return rank(/haiku/) || rank(/sonnet/) || ids[0] || '';
  return rank(/mini/, /nano|audio|realtime/) || rank(/nano/) || ids[0] || '';
}

/**
 * One prompt in, the model's text out.
 * mode 'quick': lowest latency (no or minimal thinking, short output).
 * mode 'search': the provider searches the web while answering; returns { text, sources, queries }.
 */
export async function complete(p, key, model, prompt, { signal, json = true, mode = 'normal', maxTokens } = {}) {
  const quick = mode === 'quick', search = mode === 'search';
  if (p === 'gemini') {
    const gen = {};
    if (json && !search) gen.responseMimeType = 'application/json';
    if (quick) gen.thinkingConfig = /2\.5/.test(model) ? { thinkingBudget: /pro/.test(model) ? 128 : 0 } : { thinkingLevel: 'low' };
    if (maxTokens) gen.maxOutputTokens = maxTokens;
    const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: gen };
    if (search) body.tools = [{ google_search: {} }];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    let j;
    try { j = await call(p, url, { method: 'POST', headers: headersFor(p, key), body: JSON.stringify(body) }, search ? 150000 : 90000, signal, model); }
    catch (e) {
      if (e.code !== 'bad_request') throw e;
      // Older or newer models may reject a thinking setting or the search tool: retry plainly.
      delete gen.thinkingConfig; delete body.tools; if (json) gen.responseMimeType = 'application/json';
      j = await call(p, url, { method: 'POST', headers: headersFor(p, key), body: JSON.stringify(body) }, 90000, signal, model);
    }
    const c = (j.candidates || [])[0];
    if (!c && j.promptFeedback && j.promptFeedback.blockReason) throw new AIError('blocked', 'Gemini declined to answer this one. Try again or use another model.');
    const text = ((c && c.content && c.content.parts) || []).map(x => x.text || '').join('');
    if (!search) return text;
    const g = (c && c.groundingMetadata) || {};
    return { text, sources: (g.groundingChunks || []).map(x => x.web).filter(Boolean).map(w => ({ url: w.uri, title: w.title || '' })), queries: g.webSearchQueries || [] };
  }
  if (p === 'anthropic') {
    const body = { model, max_tokens: maxTokens || (quick ? 1500 : 8000), messages: [{ role: 'user', content: prompt }] };
    if (search) body.tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }];
    let j;
    try { j = await call(p, 'https://api.anthropic.com/v1/messages', { method: 'POST', headers: headersFor(p, key), body: JSON.stringify(body) }, search ? 150000 : 90000, signal, model); }
    catch (e) { if (e.code !== 'bad_request' || !search) throw e; delete body.tools; j = await call(p, 'https://api.anthropic.com/v1/messages', { method: 'POST', headers: headersFor(p, key), body: JSON.stringify(body) }, 90000, signal, model); }
    const blocks = j.content || [];
    const text = blocks.filter(x => x.type === 'text').map(x => x.text).join('');
    if (!search) return text;
    const sources = [];
    for (const b of blocks) if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) for (const r of b.content) if (r.url) sources.push({ url: r.url, title: r.title || '' });
    return { text, sources, queries: blocks.filter(x => x.type === 'server_tool_use').map(x => x.input && x.input.query).filter(Boolean) };
  }
  // OpenAI: the Responses API carries web search; Chat Completions is the fallback.
  if (search) {
    try {
      const j = await call(p, 'https://api.openai.com/v1/responses', { method: 'POST', headers: headersFor(p, key), body: JSON.stringify({ model, input: prompt, tools: [{ type: 'web_search' }] }) }, 150000, signal, model);
      let text = ''; const sources = [];
      for (const o of j.output || []) if (o.type === 'message') for (const c of o.content || []) if (c.type === 'output_text') { text += c.text || ''; for (const a of c.annotations || []) if (a.type === 'url_citation' && a.url) sources.push({ url: a.url, title: a.title || '' }); }
      return { text, sources, queries: [] };
    } catch (e) { if (e.code !== 'bad_request' && e.code !== 'model') throw e; }
  }
  const body = { model, messages: [{ role: 'user', content: prompt }] };
  if (quick && /^(o\d|gpt-5)/.test(model)) body.reasoning_effort = 'minimal';
  let j;
  try { j = await call(p, 'https://api.openai.com/v1/chat/completions', { method: 'POST', headers: headersFor(p, key), body: JSON.stringify(body) }, 120000, signal, model); }
  catch (e) { if (e.code !== 'bad_request' || !body.reasoning_effort) throw e; delete body.reasoning_effort; j = await call(p, 'https://api.openai.com/v1/chat/completions', { method: 'POST', headers: headersFor(p, key), body: JSON.stringify(body) }, 120000, signal, model); }
  const text = ((j.choices || [])[0] || {}).message?.content || '';
  return search ? { text, sources: [], queries: [] } : text;
}

/** Pulls the JSON value out of a reply, tolerating code fences and chatter around it. */
export function parseJSON(text) {
  let t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(t); } catch {}
  const a = t.search(/[\[{]/);
  if (a < 0) throw new AIError('invalid_json', 'The AI replied in an unexpected format. Try again.');
  const open = t[a], close = open === '[' ? ']' : '}';
  const b = t.lastIndexOf(close);
  if (b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  throw new AIError('invalid_json', 'The AI replied in an unexpected format. Try again.');
}
