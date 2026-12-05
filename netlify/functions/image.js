const { store } = require('../../lib/shared');
exports.handler = async (event) => {
  const id = (event.queryStringParameters || {}).id || '';
  if (!/^[a-f0-9]{12}$/.test(id)) return { statusCode: 400, body: 'bad id' };
  const r = await store(event).getWithMetadata('img/' + id, { type: 'arrayBuffer' });
  if (!r) return { statusCode: 404, body: 'yok' };
  const buf = Buffer.from(r.data), len = buf.length;
  const h = { 'Content-Type': (r.metadata || {}).type || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'Accept-Ranges': 'bytes' };
  const m = /bytes=(\d*)-(\d*)/.exec((event.headers || {}).range || '');
  if (m) {
    const s = m[1] ? +m[1] : 0, e = Math.min(m[2] ? +m[2] : len - 1, len - 1);
    if (s > e) return { statusCode: 416, headers: { 'Content-Range': 'bytes */' + len }, body: '' };
    return { statusCode: 206, isBase64Encoded: true, headers: { ...h, 'Content-Range': `bytes ${s}-${e}/${len}` }, body: buf.slice(s, e + 1).toString('base64') };
  }
  return { statusCode: 200, isBase64Encoded: true, headers: h, body: buf.toString('base64') };
};
