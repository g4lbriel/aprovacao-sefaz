const crypto = require('crypto');

// Cifra segredos guardados no banco (AES-256-GCM). A chave deriva do ACCESS_CODE_HASH, que só existe
// no servidor: quem ler só o banco não consegue abrir o token. Trocar o código de acesso invalida o token
// salvo e ele precisa ser cadastrado de novo.
function chave() {
  const base = process.env.ACCESS_CODE_HASH || '';
  if (!base) throw new Error('servidor sem segredo de cifra');
  return crypto.createHash('sha256').update('aprovacao-sefaz:segredo:v1:' + base).digest();
}

function cifrar(texto) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chave(), iv);
  const dados = Buffer.concat([c.update(String(texto), 'utf8'), c.final()]);
  return ['v1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), dados.toString('base64url')].join('.');
}

function decifrar(valor) {
  const p = String(valor || '').split('.');
  if (p.length !== 4 || p[0] !== 'v1') throw new Error('segredo em formato desconhecido');
  const d = crypto.createDecipheriv('aes-256-gcm', chave(), Buffer.from(p[1], 'base64url'));
  d.setAuthTag(Buffer.from(p[2], 'base64url'));
  return Buffer.concat([d.update(Buffer.from(p[3], 'base64url')), d.final()]).toString('utf8');
}

module.exports = { cifrar, decifrar };
