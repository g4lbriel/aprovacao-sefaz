const crypto = require('crypto');

// Token de sincronização derivado do hash do código de acesso (segredo só do servidor).
// O navegador recebe o token ao desbloquear e o devolve em cada chamada de /api/*.
function tokenEsperado() {
  const base = process.env.ACCESS_CODE_HASH || '';
  if (!base) return '';
  return crypto.createHmac('sha256', base).update('aprovacao-sefaz:token:v1').digest('hex');
}

function tokenValido(req) {
  const esperado = tokenEsperado();
  const recebido = String(req.headers['x-token'] || '');
  if (!esperado || recebido.length !== esperado.length) return false;
  return crypto.timingSafeEqual(Buffer.from(recebido), Buffer.from(esperado));
}

function lerJson(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b && typeof b === 'object' ? b : null;
}

function responder(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(obj));
}

module.exports = { tokenEsperado, tokenValido, lerJson, responder };
