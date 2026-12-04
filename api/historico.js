const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { rest } = require('./_lib/supabase');
const { TIPOS_HISTORICO } = require('./_lib/registro');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LIMITE_PADRAO = 100;
const LIMITE_MAX = 200;
const LIMITE_BYTES = 3000000; // a resposta da função no Vercel não pode passar de 4,5 MB

// POST /api/historico  { depois?: { ts, id }, limite? }   (ou { acao: 'resumo' | 'lista' | 'baixar' | 'trechos' | 'estado' | 'epoca', ... }, ver api/_lib/sincronia.js)
// Devolve os eventos do histórico (respostas, missões, redações...) em ordem, paginados.
// O aparelho aplica cada um do mesmo jeito que aplica os que ele mesmo gerou.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req) || {};
  // Ações de sincronização entre aparelhos (api/_lib/sincronia.js). Sem `acao` vale o histórico de eventos.
  if (b.acao && b.acao !== 'historico') return require('./_lib/sincronia')(req, res, b);
  const limite = Math.min(LIMITE_MAX, Math.max(1, Math.trunc(Number(b.limite)) || LIMITE_PADRAO));
  const dep = b.depois && typeof b.depois === 'object' ? b.depois : null;
  const dts = dep && typeof dep.ts === 'string' && Number.isFinite(Date.parse(dep.ts)) ? new Date(Date.parse(dep.ts)).toISOString() : null;
  const did = dep && typeof dep.id === 'string' && UUID.test(dep.id) ? dep.id.toLowerCase() : null;

  let q = 'eventos?select=id,tipo,ocorrido_em,payload&ocorrido_em=not.is.null&tipo=in.(' + TIPOS_HISTORICO.join(',') + ')';
  if (dts) {
    const t = encodeURIComponent(dts);
    q += '&or=(ocorrido_em.gt.' + t + (did ? ',and(ocorrido_em.eq.' + t + ',id.gt.' + did + ')' : '') + ')';
  }
  q += '&order=ocorrido_em.asc,id.asc&limit=' + (limite + 1);
  try {
    const r = await rest(q, { method: 'GET' });
    const linhas = await r.json();
    if (!Array.isArray(linhas)) throw new Error('resposta inesperada');
    const eventos = [];
    let bytes = 0, mais = linhas.length > limite;
    for (const l of linhas.slice(0, limite)) {
      const e = { id: l.id, tipo: l.tipo, ts: new Date(Date.parse(l.ocorrido_em)).toISOString(), payload: l.payload || {} };
      const n = JSON.stringify(e).length;
      if (eventos.length && bytes + n > LIMITE_BYTES) { mais = true; break; }
      eventos.push(e);
      bytes += n;
    }
    const ult = eventos[eventos.length - 1];
    responder(res, 200, { ok: true, eventos, proximo: mais && ult ? { ts: ult.ts, id: ult.id } : null });
  } catch (err) {
    console.error('historico falhou', err && err.message);
    responder(res, 502, { ok: false, erro: 'falha_banco' });
  }
};
