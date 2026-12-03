const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { rest } = require('./_lib/supabase');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TIPO = /^[a-z][a-z0-9_]{0,39}$/;
const MAX_LOTE = 200;
const MAX_PAYLOAD = 16000;

function dataValida(v) {
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

// POST /api/sync  { dispositivo, eventos:[{id,tipo,ts,payload}], estado?:{chave,valor,ts} }
// Idempotente: o id do evento é a chave primária, repetir o envio não duplica.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req);
  if (!b) return responder(res, 400, { ok: false, erro: 'corpo_invalido' });

  const disp = typeof b.dispositivo === 'string' ? b.dispositivo.slice(0, 64) : null;
  const lista = Array.isArray(b.eventos) ? b.eventos : [];
  if (lista.length > MAX_LOTE) return responder(res, 413, { ok: false, erro: 'lote_grande' });

  const linhas = [];
  const rejeitados = [];
  const vistos = new Set();
  for (const e of lista) {
    const id = e && typeof e.id === 'string' ? e.id.toLowerCase() : '';
    const ts = e && dataValida(e.ts);
    const pl = e && e.payload && typeof e.payload === 'object' ? e.payload : {};
    if (!UUID.test(id) || !TIPO.test(String(e.tipo)) || !ts || JSON.stringify(pl).length > MAX_PAYLOAD) {
      if (id) rejeitados.push(id);
      continue;
    }
    if (vistos.has(id)) continue;
    vistos.add(id);
    linhas.push({ id, tipo: e.tipo, payload: pl, ocorrido_em: ts, dispositivo: disp });
  }

  try {
    if (linhas.length) {
      await rest('eventos?on_conflict=id', { body: linhas, prefer: 'resolution=ignore-duplicates,return=minimal' });
    }
    const st = b.estado;
    if (st && typeof st.chave === 'string' && /^[a-z0-9_.-]{1,40}$/.test(st.chave) && st.valor && typeof st.valor === 'object' && JSON.stringify(st.valor).length < 500000) {
      const ts = dataValida(st.ts);
      if (ts) await rest('rpc/gravar_estado', { body: { p_chave: st.chave, p_valor: st.valor, p_ts: ts } });
    }
  } catch (err) {
    console.error('sync falhou', err && err.message);
    return responder(res, 502, { ok: false, erro: 'falha_banco' });
  }
  // aceitos: todos os ids válidos (inclusive os que já existiam), o cliente pode apagar da fila.
  responder(res, 200, { ok: true, aceitos: Array.from(vistos), rejeitados });
};
