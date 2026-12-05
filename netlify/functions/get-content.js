const { loadCfg } = require('../../lib/shared');
exports.handler = async (event) => {
  const c = await loadCfg(event);
  const images = c.images.filter((i) => i.visible).map((i) => (i.id.startsWith('static:') ? i.id.slice(7) : '/.netlify/functions/image?id=' + i.id));
  return { statusCode: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=20' }, body: JSON.stringify({ ...c, images, blocks: c.blocks.filter((b) => b.visible).map((b) => ({ kind: b.kind, text: b.text, src: '/.netlify/functions/image?id=' + b.id })) }) };
};
