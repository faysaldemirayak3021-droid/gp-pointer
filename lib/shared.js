const crypto = require('crypto');
const { connectLambda, getStore } = require('@netlify/blobs');
const base = require('../products-config.json');
const json = (code, obj) => ({ statusCode: code, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
const store = (event) => { connectLambda(event); return getStore('gp-site'); };
async function loadCfg(event) {
  let ov = {};
  try { ov = (await store(event).get('content', { type: 'json' })) || {}; } catch (e) {}
  const c = { ...base, ...ov, seller: { ...base.seller, ...ov.seller }, legal: { ...base.legal, ...ov.legal } };
  c.pricing = { ...base.pricing, ...(ov.pricing || {}) };
  const pc = c.pricing, pct = (t, o) => (o > t ? Math.round((1 - t / o) * 100) : 0), o2 = pc.list * 2;
  c.packages = [{ id: '1', label: '1 Adet GP POINTER', qty: 1, total: pc.single, old: pc.list > pc.single ? pc.list : 0, badge: pct(pc.single, pc.list) ? '%' + pct(pc.single, pc.list) + ' indirim' : '' },
    { id: '2', label: '2 Adet GP POINTER', qty: 2, total: pc.doubleTotal, old: o2 > pc.doubleTotal ? o2 : 0, badge: pct(pc.doubleTotal, o2) ? '%' + pct(pc.doubleTotal, o2) + ' indirim' : '' }];
  c.images = (ov.images || base.images).map((x) => (typeof x === 'string' ? { id: 'static:' + x, visible: true } : x));
  c.blocks = c.blocks || [];
  return c;
}
function authed(event) {
  const p = process.env.ADMIN_PASSWORD || '', h = (event.headers || {})['x-admin-pass'] || '';
  return p.length >= 8 && h.length === p.length && crypto.timingSafeEqual(Buffer.from(h), Buffer.from(p));
}
async function sheet(payload) {
  const r = await fetch(process.env.GOOGLE_APPS_SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ secret: process.env.GOOGLE_API_SECRET, ...payload }) });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || 'Sheets hatası');
  return d;
}
module.exports = { loadCfg, store, authed, json, sheet };
