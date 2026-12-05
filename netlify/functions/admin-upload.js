const crypto = require('crypto');
const { store, authed, json } = require('../../lib/shared');
const CH = 3 * 1024 * 1024, MAXCH = 17; // parça başına 3 MB, en fazla 17 parça (~51 MB)
const kind = (b) => (b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b.slice(0, 4).toString() === 'GIF8' ? 'image/gif' : b.slice(4, 8).toString() === 'ftyp' ? 'video/mp4' : null);
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST' || !authed(event)) return json(401, { error: 'Yetkisiz' });
  const { data, purpose, vid } = JSON.parse(event.body || '{}');
  const buf = Buffer.from(String(data || ''), 'base64');
  if (buf.length > 4.2e6) return json(400, { error: 'Dosya çok büyük (en fazla 4 MB). Daha kısa veya sıkıştırılmış bir dosya deneyin.' });
  if (vid) { // parça parça video yükleme (2-3 dk video için)
    const id = String(vid.id || ''), n = Number(vid.n), total = Number(vid.total);
    if (!/^[a-f0-9]{12}$/.test(id) || !Number.isInteger(n) || !Number.isInteger(total) || total < 1 || total > MAXCH || n < 0 || n >= total) return json(400, { error: 'Geçersiz video parçası' });
    if (n < total - 1 ? buf.length !== CH : (buf.length < 1 || buf.length > CH)) return json(400, { error: 'Geçersiz parça boyutu' });
    if (n === 0 && kind(buf) !== 'video/mp4') return json(400, { error: 'Yalnızca MP4 video yüklenebilir' });
    const st = store(event);
    await st.set('img/' + id + '_' + n, buf);
    if (n < total - 1) return json(200, { ok: true });
    await st.set('img/' + id, Buffer.from('v'), { metadata: { type: 'video/mp4', chunks: total, size: (total - 1) * CH + buf.length } });
    return json(200, { ok: true, id, type: 'video/mp4' });
  }
  const type = buf.length > 100 ? kind(buf) : null;
  if (!type || (purpose !== 'block' && !type.startsWith('image/'))) return json(400, { error: 'Desteklenmeyen dosya türü' });
  const id = crypto.randomBytes(6).toString('hex');
  await store(event).set('img/' + id, buf, { metadata: { type } });
  return json(200, { ok: true, id, type });
};
