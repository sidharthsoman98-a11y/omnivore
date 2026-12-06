// AI error parsing: which limit, which model, when to retry.
import assert from 'node:assert/strict';
import { quotaInfo } from '../assets/js/ai.js';
let n = 0; const t = (name, fn) => { fn(); n++; };
const g = (id, model, value, delay, msg) => JSON.stringify({ error: { code: 429, status: 'RESOURCE_EXHAUSTED', message: msg || 'You exceeded your current quota.', details: [
  { '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaMetric: 'generativelanguage.googleapis.com/generate_content_free_tier_requests', quotaId: id, quotaDimensions: { location: 'global', model }, quotaValue: String(value) }] },
  ...(delay ? [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: delay }] : [])] } });
t('per-minute limit with retry delay', () => { const q = quotaInfo(g('GenerateRequestsPerMinutePerProjectPerModel-FreeTier', 'gemini-2.5-flash', 10, '17s')); assert.equal(q.kind, 'minute'); assert.equal(q.retryAfter, 17); assert.equal(q.model, 'gemini-2.5-flash'); });
t('daily limit', () => { const q = quotaInfo(g('GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'gemini-2.5-pro', 100)); assert.equal(q.kind, 'day'); assert.equal(q.limit, 100); });
t('model not on the free tier', () => { const q = quotaInfo(g('GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'gemini-3-pro-preview', 0)); assert.equal(q.limit, 0); });
t('limit parsed from message text', () => { const q = quotaInfo(JSON.stringify({ error: { message: 'Quota exceeded for metric: x, limit: 0, model: gemini-2.0-flash. Please retry in 17.59s.' } })); assert.equal(q.limit, 0); assert.equal(q.model, 'gemini-2.0-flash'); assert.equal(q.retryAfter, 18); });
t('OpenAI out of credit', () => { assert.equal(quotaInfo(JSON.stringify({ error: { message: 'You exceeded your current quota', code: 'insufficient_quota' } })).kind, 'credit'); });
t('Gemini generic quota wording is not read as out of credit', () => { assert.notEqual(quotaInfo(g('GenerateRequestsPerMinutePerProjectPerModel-FreeTier', 'gemini-2.5-flash', 10, '9s', 'You exceeded your current quota, please check your plan and billing details.')).kind, 'credit'); });
console.log(`ai tests: ${n} passed`);
