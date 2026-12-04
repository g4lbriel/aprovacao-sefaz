const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { rest } = require('./_lib/supabase');
const registro = require('./_lib/registro');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TIPO = /^[a-z][a-z0-9_]{0,39}$/;
const MAX_LOTE = 200;

function texto(v, max) {
  return typeof v === 'string' && v.length > 0 && v.length <= max ? v : null;
}

// Cartão a gravar a partir de um evento cartao_avaliado, ou null se vier malformado.
function cartaoDoEvento(l) {
  const c = l.payload && l.payload.cartao;
  const f = l.payload && l.payload.fsrs;
  if (!c || !f || typeof f !== 'object' || !UUID.test(String(c.id))) return null;
  const disciplina = texto(c.disciplina, 200), frente = texto(c.frente, 4000), verso = texto(c.verso, 8000);
  if (!disciplina || !frente || !verso) return null;
  return { p_id: String(c.id).toLowerCase(), p_disciplina: disciplina, p_topico: texto(c.topico, 200), p_frente: frente, p_verso: verso, p_fsrs: f, p_ts: l.ocorrido_em };
}

const INT = (v, min, max, pad) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : pad; };
const ID = (v) => (typeof v === 'string' && UUID.test(v) ? v.toLowerCase() : null);

// Eventos do catálogo viram linhas das tabelas. Dentro do lote vale o evento mais recente de cada id.
function entidades(linhas) {
  const disc = new Map(), top = new Map(), arq = new Map(), tre = new Map(), env = new Map();
  for (const l of linhas) {
    const p = l.payload || {};
    const rem = p.removido === true ? l.ocorrido_em : null;
    if (l.tipo === 'disciplina_salva') {
      const id = ID(p.id), nome = texto(p.nome, 200);
      if (id && nome) disc.set(id, { id, nome, questoes: INT(p.questoes, 0, 1000, null), ordem: INT(p.ordem, 0, 100000, 0), progresso: INT(p.progresso, 0, 100, 0), removido_em: rem, atualizado_em: l.ocorrido_em });
    } else if (l.tipo === 'topico_salvo') {
      const id = ID(p.id), did = ID(p.disciplina_id), nome = texto(p.nome, 200);
      if (id && did && nome) top.set(id, { id, disciplina_id: did, nome, ordem: INT(p.ordem, 0, 100000, 0), progresso: INT(p.progresso, 0, 100, 0), situacao: texto(p.situacao, 40) || 'Não iniciado', removido_em: rem, atualizado_em: l.ocorrido_em });
    } else if (l.tipo === 'arquivo_salvo') {
      const id = ID(p.id), tid = ID(p.topico_id), nome = texto(p.nome, 300);
      if (id && tid && nome && ['pdf', 'txt', 'md'].includes(p.tipo)) arq.set(id, { id, topico_id: tid, nome, tipo: p.tipo, tamanho: INT(p.tamanho, 0, 1e10, 0), paginas: INT(p.paginas, 0, 100000, null), total_trechos: INT(p.total_trechos, 0, 1e6, 0), sem_texto: p.sem_texto === true, lido_em: p.lido === true ? l.ocorrido_em : null, removido_em: rem, atualizado_em: l.ocorrido_em });
    } else if (l.tipo === 'arquivo_trecho') {
      const aid = ID(p.arquivo_id), n = INT(p.n, 0, 1e6, null), t = texto(p.texto, 12000);
      if (aid && n !== null && t) tre.set(aid + ':' + n, { arquivo_id: aid, n, pagina: INT(p.pagina, 0, 100000, null), texto: t });
    } else if (l.tipo === 'arquivo_enviado') {
      const id = ID(p.id), c = texto(p.caminho, 400);
      if (id && c && c.startsWith(id + '/')) env.set(id, { caminho: c, enviado_em: l.ocorrido_em });
    }
  }
  return { disc: [...disc.values()], top: [...top.values()], arq: [...arq.values()], tre: [...tre.values()], env };
}

async function gravarEntidades(e) {
  const up = (tab, rows) => rows.length ? rest(tab + '?on_conflict=id', { body: rows, prefer: 'resolution=merge-duplicates,return=minimal' }) : null;
  await up('disciplinas', e.disc);
  await up('topicos', e.top);
  await up('arquivos', e.arq);
  if (e.tre.length) await rest('trechos?on_conflict=arquivo_id,n', { body: e.tre, prefer: 'resolution=ignore-duplicates,return=minimal' });
  for (const [id, v] of e.env) await rest('arquivos?id=eq.' + id, { method: 'PATCH', body: v, prefer: 'return=minimal' });
}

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
    if (!UUID.test(id) || !TIPO.test(String(e.tipo)) || !ts || JSON.stringify(pl).length > registro.limitePayload(String(e.tipo))) {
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
    await gravarEntidades(entidades(linhas));
    // Respostas, missões, erros, redações e demais registros do histórico (ver api/_lib/registro.js).
    const reg = registro.registros(linhas);
    await registro.gravar(reg);
    // Cartão criado sobe com o agendamento inicial; a avaliação seguinte só atualiza o agendamento.
    for (const c of reg.cartoesNovos.values()) await rest('rpc/gravar_card', { body: c });
    // Agendamento FSRS: o último avaliado de cada cartão vence (a função SQL ainda confere a data).
    const porCartao = new Map();
    for (const l of linhas) {
      if (l.tipo !== 'cartao_avaliado') continue;
      const c = cartaoDoEvento(l);
      if (c && (!porCartao.has(c.p_id) || porCartao.get(c.p_id).p_ts < c.p_ts)) porCartao.set(c.p_id, c);
    }
    for (const c of porCartao.values()) await rest('rpc/gravar_card', { body: c });
    await registro.gravarExtrasDeCartao(reg);
    const st = b.estado;
    if (st && typeof st.chave === 'string' && /^[a-z0-9_.-]{1,40}$/.test(st.chave) && st.valor && typeof st.valor === 'object' && JSON.stringify(st.valor).length < 2000000) {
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
