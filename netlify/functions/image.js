const { store } = require('../../lib/shared');
const CH = 3 * 1024 * 1024; // admin-upload.js ile aynı olmalı
exports.handler = async (event) => {
  const id = (event.queryStringParameters || {}).id || '';
  if (!/^[a-f0-9]{12}$/.test(id)) return { statusCode: 400, body: 'bad id' };
  const st = store(event);
  const r = await st.getWithMetadata('img/' + id, { type: 'arrayBuffer' });
  if (!r) return { statusCode: 404, body: 'yok' };
  const meta = r.metadata || {}, chunked = !!meta.chunks, len = chunked ? Number(meta.size) : Buffer.from(r.data).length;
  const h = { 'Content-Type': meta.type || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'Accept-Ranges': 'bytes' };
  const m = /bytes=(\d*)-(\d*)/.exec((event.headers || {}).range || '');
  let s = 0, e = len - 1;
  if (m) { if (m[1] === '' && m[2] !== '') s = Math.max(0, len - Number(m[2])); else { s = m[1] ? Number(m[1]) : 0; e = m[2] ? Math.min(Number(m[2]), len - 1) : len - 1; } }
  if (chunked) e = Math.min(e, s + CH - 1); // Netlify yanıt sınırı (6 MB) için tek seferde en fazla 3 MB
  if (s > e || s >= len) return { statusCode: 416, headers: { 'Content-Range': 'bytes */' + len }, body: '' };
  let body;
  if (chunked) {
    const a = Math.floor(s / CH), b = Math.floor(e / CH), parts = [];
    for (let i = a; i <= b; i++) { const c = await st.get('img/' + id + '_' + i, { type: 'arrayBuffer' }); if (!c) return { statusCode: 404, body: 'parça yok' }; parts.push(Buffer.from(c)); }
    body = Buffer.concat(parts).slice(s - a * CH, s - a * CH + (e - s + 1));
  } else body = Buffer.from(r.data).slice(s, e + 1);
  const partial = m || (chunked && e < len - 1);
  return { statusCode: partial ? 206 : 200, isBase64Encoded: true, headers: partial ? { ...h, 'Content-Range': `bytes ${s}-${e}/${len}` } : h, body: body.toString('base64') };
};
