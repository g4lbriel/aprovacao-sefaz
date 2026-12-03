const crypto = require('crypto');
const { tokenEsperado } = require('./_lib/auth');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ ok: false }));
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const code = body && typeof body.code === 'string' ? body.code : '';
  const expected = process.env.ACCESS_CODE_HASH || '';
  const got = crypto.createHash('sha256').update(code).digest('hex');
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  const ok = expected.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.statusCode = ok ? 200 : 401;
  res.end(JSON.stringify(ok ? { ok, token: tokenEsperado() } : { ok }));
};
