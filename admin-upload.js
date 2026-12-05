const crypto = require('crypto');
const { store, authed, json } = require('../../lib/shared');
const kind = (b) => (b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b.slice(0, 4).toString() === 'GIF8' ? 'image/gif' : b.slice(4, 8).toString() === 'ftyp' ? 'video/mp4' : null);
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST' || !authed(event)) return json(401, { error: 'Yetkisiz' });
  const { data, purpose } = JSON.parse(event.body || '{}');
  const buf = Buffer.from(String(data || ''), 'base64');
  if (buf.length > 4.2e6) return json(400, { error: 'Dosya çok büyük (en fazla 4 MB). Daha kısa veya sıkıştırılmış bir dosya deneyin.' });
  const type = buf.length > 100 ? kind(buf) : null;
  if (!type || (purpose !== 'block' && !type.startsWith('image/'))) return json(400, { error: 'Desteklenmeyen dosya türü' });
  const id = crypto.randomBytes(6).toString('hex');
  await store(event).set('img/' + id, buf, { metadata: { type } });
  return json(200, { ok: true, id, type });
};
