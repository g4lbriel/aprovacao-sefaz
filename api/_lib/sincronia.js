// Leitura para sincronização entre aparelhos. Chamada por api/historico.js (o plano Hobby da Vercel aceita no máximo 12 funções,
// então estas ações moram na rota do histórico: POST /api/historico { acao, ... }, sempre com x-token).
//
// Ações (todas só leem):
//   resumo   { dispositivo }                 -> totais por tabela, data do estado, atividade recente de OUTRO aparelho, época de limpeza
//   lista    { tabela, depois?, limite?, modo? } -> linhas (catálogo) ou índice compacto (cartões, questões, mapas) após o cursor
//                                                   { r: recebido_em, id }, em ordem. O cursor é o instante em que o SERVIDOR recebeu a linha.
//   baixar   { tabela, ids }                 -> linhas completas por id (até 60 ids; corta por tamanho e devolve `faltam`)
//   trechos  { arquivo_id, desde?, limite? } -> trechos de texto de um arquivo, a partir do número `desde`, paginados por tamanho
//   estado                                   -> snapshot do app (estado.app) e a data dele
//   epoca    { id }                          -> se a limpeza "começar do zero" daquela época já foi aplicada
// Tudo é leitura com a service role; o token da OpenAI nunca passa por aqui. O texto dos arquivos é dado, nunca instrução.
const { responder } = require('./auth');
const { rest } = require('./supabase');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LIMITE_BYTES = 2500000;   // a resposta da função na Vercel não pode passar de 4,5 MB
const MAX_IDS = 60;             // ids na URL do PostgREST
const LISTA_MAX = 500;
const TRECHOS_MAX = 300;
const JANELA_ATIVIDADE_TIPOS = ['mapa_gerado', 'questao_criada', 'cartao_criado', 'material_flags'];

// Colunas por tabela. `completo` é o item que o aparelho grava; `indice` é o resumo que decide se vale baixar (JSON path do PostgREST).
const TABELAS = {
  disciplinas: { padrao: 'completo', completo: 'id,nome,questoes,ordem,progresso,removido_em,atualizado_em,recebido_em' },
  topicos: { padrao: 'completo', completo: 'id,disciplina_id,nome,ordem,progresso,situacao,removido_em,atualizado_em,recebido_em' },
  arquivos: { padrao: 'completo', completo: 'id,topico_id,nome,tipo,tamanho,paginas,total_trechos,sem_texto,caminho,enviado_em,removido_em,lido_em,criado_em,atualizado_em,recebido_em' },
  materiais: {
    padrao: 'indice',
    indice: 'id,recebido_em,cartoes,questoes,n_cartoes,tit:mapa->>titulo,mv:mapa->>v,aul:aula->>titulo',
    completo: 'id,topico_id,janela,chave,total_janelas,disciplina,topico,mapa,aula,modelo,gerado_em,cartoes,questoes,n_cartoes,atualizado_em,recebido_em'
  },
  cards: {
    padrao: 'indice',
    indice: 'id,recebido_em,removido_em,lr:fsrs->>last_review,reps:fsrs->>reps',
    completo: 'id,disciplina,topico,frente,verso,fsrs,topico_id,fonte,origem,removido_em,atualizado_em,recebido_em'
  },
  questoes: {
    padrao: 'indice',
    indice: 'id,recebido_em,removida_em,vista,lr:estado->>last_review,reps:estado->>reps',
    completo: 'id,topico_id,janela,enunciado,alternativas,correta,porques,truque,tema,fonte,origem,familia,semente,assinatura,modelo,criada_em,estado,vista,ultima,removida_em,extra,atualizado_em,recebido_em'
  }
};

const aspas = (v) => '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
const bytes = (o) => JSON.stringify(o).length;

function cursorDe(b) {
  const d = b && b.depois && typeof b.depois === 'object' ? b.depois : null;
  const r = d && typeof d.r === 'string' && d.r.length <= 40 && Number.isFinite(Date.parse(d.r)) ? d.r : null;
  const id = d && typeof d.id === 'string' && d.id.length <= 400 ? d.id : null;
  return r ? { r, id } : null;
}

async function resumo(b) {
  const disp = typeof b.dispositivo === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(b.dispositivo) ? b.dispositivo : null;
  const contar = async (tab) => {
    const r = await rest(tab + '?select=id&limit=1', { method: 'GET', prefer: 'count=exact' });
    const m = /\/(\d+)\s*$/.exec(r.headers.get('content-range') || '');
    return m ? Number(m[1]) : 0;
  };
  const nomes = Object.keys(TABELAS);
  const [contagens, est, ativ] = await Promise.all([
    Promise.all(nomes.map(contar)),
    rest('estado?select=atualizado_em&chave=eq.app', { method: 'GET' }).then((r) => r.json()),
    disp
      ? rest('eventos?select=ocorrido_em,dispositivo&ocorrido_em=not.is.null&dispositivo=neq.' + encodeURIComponent(disp) + '&tipo=in.(' + JANELA_ATIVIDADE_TIPOS.join(',') + ')&order=ocorrido_em.desc&limit=1', { method: 'GET' }).then((r) => r.json())
      : Promise.resolve([])
  ]);
  const totais = {};
  nomes.forEach((n, i) => { totais[n] = contagens[i]; });
  const agora = Date.now();
  const a = Array.isArray(ativ) && ativ[0] ? ativ[0] : null;
  const t = a ? Date.parse(a.ocorrido_em) : NaN;
  return {
    ok: true, agora: new Date(agora).toISOString(), totais,
    estado_ts: Array.isArray(est) && est[0] ? new Date(Date.parse(est[0].atualizado_em)).toISOString() : null,
    // Há quantos segundos outro aparelho gerou material (mapa, cartões, questões). null se nunca.
    outro_gerou_ha_s: Number.isFinite(t) ? Math.max(0, Math.round((agora - t) / 1000)) : null,
    outro_dispositivo: a ? a.dispositivo : null
  };
}

async function lista(b) {
  const def = TABELAS[b.tabela];
  if (!def) return { status: 400, corpo: { ok: false, erro: 'tabela_invalida' } };
  const modo = b.modo === 'completo' || b.modo === 'indice' ? b.modo : def.padrao;
  const cols = def[modo] || def.completo;
  const limite = Math.min(LISTA_MAX, Math.max(1, Math.trunc(Number(b.limite)) || 200));
  const c = cursorDe(b);
  let q = b.tabela + '?select=' + cols;
  if (c) {
    const t = encodeURIComponent(c.r);
    q += '&or=(recebido_em.gt.' + t + (c.id ? ',and(recebido_em.eq.' + t + ',id.gt.' + encodeURIComponent(aspas(c.id)) + ')' : '') + ')';
  }
  q += '&order=recebido_em.asc,id.asc&limit=' + (limite + 1);
  const r = await rest(q, { method: 'GET' });
  const linhas = await r.json();
  if (!Array.isArray(linhas)) throw new Error('resposta inesperada');
  const itens = [];
  let mais = linhas.length > limite, tam = 0;
  for (const l of linhas.slice(0, limite)) {
    const n = bytes(l);
    if (itens.length && tam + n > LIMITE_BYTES) { mais = true; break; }
    itens.push(l); tam += n;
  }
  const ult = itens[itens.length - 1];
  return { status: 200, corpo: { ok: true, modo, itens, ultimo: ult ? { r: ult.recebido_em, id: ult.id } : null, mais } };
}

async function baixar(b) {
  const def = TABELAS[b.tabela];
  if (!def) return { status: 400, corpo: { ok: false, erro: 'tabela_invalida' } };
  const ids = (Array.isArray(b.ids) ? b.ids : []).filter((x) => typeof x === 'string' && x.length <= 400).slice(0, MAX_IDS);
  if (!ids.length) return { status: 200, corpo: { ok: true, linhas: [], faltam: [] } };
  if (b.tabela !== 'materiais' && !ids.every((x) => UUID.test(x))) return { status: 400, corpo: { ok: false, erro: 'id_invalido' } };
  const r = await rest(b.tabela + '?select=' + def.completo + '&id=in.(' + ids.map((x) => encodeURIComponent(aspas(x))).join(',') + ')', { method: 'GET' });
  const todas = await r.json();
  if (!Array.isArray(todas)) throw new Error('resposta inesperada');
  const linhas = [];
  let tam = 0;
  for (const l of todas) {
    const n = bytes(l);
    if (linhas.length && tam + n > LIMITE_BYTES) break;
    linhas.push(l); tam += n;
  }
  const tem = new Set(linhas.map((l) => l.id));
  // `faltam` são os ids pedidos que não vieram por causa do tamanho (o aparelho pede de novo). Os que não existem mais ficam em `ausentes`.
  const existe = new Set(todas.map((l) => l.id));
  return { status: 200, corpo: { ok: true, linhas, faltam: ids.filter((x) => existe.has(x) && !tem.has(x)), ausentes: ids.filter((x) => !existe.has(x)) } };
}

async function trechos(b) {
  const aid = typeof b.arquivo_id === 'string' && UUID.test(b.arquivo_id) ? b.arquivo_id.toLowerCase() : null;
  if (!aid) return { status: 400, corpo: { ok: false, erro: 'id_invalido' } };
  const desde = Math.max(0, Math.trunc(Number(b.desde)) || 0);
  const limite = Math.min(TRECHOS_MAX, Math.max(1, Math.trunc(Number(b.limite)) || 120));
  const r = await rest('trechos?select=n,pagina,texto&arquivo_id=eq.' + aid + '&n=gte.' + desde + '&order=n.asc&limit=' + (limite + 1), { method: 'GET' });
  const todas = await r.json();
  if (!Array.isArray(todas)) throw new Error('resposta inesperada');
  const linhas = [];
  let tam = 0, mais = todas.length > limite;
  for (const l of todas.slice(0, limite)) {
    const n = bytes(l);
    if (linhas.length && tam + n > LIMITE_BYTES) { mais = true; break; }
    linhas.push(l); tam += n;
  }
  const ult = linhas[linhas.length - 1];
  return { status: 200, corpo: { ok: true, linhas, proximo: mais && ult ? ult.n + 1 : null } };
}

async function estado() {
  const r = await rest('estado?select=valor,atualizado_em&chave=eq.app', { method: 'GET' });
  const l = await r.json();
  const e = Array.isArray(l) && l[0] ? l[0] : null;
  return { status: 200, corpo: { ok: true, ts: e ? new Date(Date.parse(e.atualizado_em)).toISOString() : null, valor: e ? e.valor : null } };
}

async function epoca(b) {
  const L = require('./limpeza');
  const id = typeof b.id === 'string' ? b.id : '';
  if (!L.EPOCAS.includes(id)) return { status: 400, corpo: { ok: false, erro: 'epoca_desconhecida' } };
  const l = await L.lerEpoca(id);
  return { status: 200, corpo: { ok: true, concluida: !!(l && l.concluida_em) } };
}

// req já foi autenticado por api/historico.js.
async function tratar(req, res, b) {
  try {
    let out;
    switch (b.acao) {
      case 'resumo': out = { status: 200, corpo: await resumo(b) }; break;
      case 'lista': out = await lista(b); break;
      case 'baixar': out = await baixar(b); break;
      case 'trechos': out = await trechos(b); break;
      case 'estado': out = await estado(); break;
      case 'epoca': out = await epoca(b); break;
      default: out = { status: 400, corpo: { ok: false, erro: 'acao_invalida' } };
    }
    responder(res, out.status, out.corpo);
  } catch (err) {
    console.error('sincronia falhou', String((err && err.message) || err).slice(0, 200));
    responder(res, 502, { ok: false, erro: 'falha_banco' });
  }
}

module.exports = tratar;
module.exports.TABELAS = TABELAS;
