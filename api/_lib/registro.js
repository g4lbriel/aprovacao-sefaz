// Registro do que o Gabriel responde e do que o sistema produz: eventos viram linhas das tabelas
// missoes, respostas, erros, redacoes, redacao_versoes, cartoes_sugeridos, dias, respostas_faladas, duvidas e cards.
// Lógica pura (sem rede) em registros(); a gravação fica em gravar(). Tolerante a campos extras ou ausentes.
const { rest } = require('./supabase');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DIA = /^\d{4}-\d{2}-\d{2}$/;

// Eventos que a aba Histórico lê de volta (api/historico.js) e o aparelho espelha no IndexedDB.
const TIPOS_HISTORICO = [
  'missao_salva', 'missao_concluida', 'vf_resposta', 'sim_resposta', 'questao_respondida', 'cartao_avaliado', 'cartao_criado',
  'cartao_sugerido', 'cartao_descartado', 'erro_registrado', 'erro_classificado', 'dia_descanso', 'dia_concluido', 'releitura_concluida',
  'redacao_proposta', 'redacao_avaliada', 'redacao_melhorada', 'resposta_falada', 'duvida_tirada', 'aula_concluida'
];
// Eventos com conteúdo grande (mapa, questões, correção completa) têm limite maior que o padrão.
const TIPOS_GRANDES = new Set(['mapa_gerado', 'aula_gerada', 'missao_salva', 'questao_criada', 'redacao_proposta', 'redacao_avaliada', 'redacao_melhorada', 'resposta_falada', 'duvida_tirada']);
const MAX_PAYLOAD = 16000;
const MAX_PAYLOAD_GRANDE = 300000;
function limitePayload(tipo) { return TIPOS_GRANDES.has(tipo) ? MAX_PAYLOAD_GRANDE : MAX_PAYLOAD; }

const T = (v, max) => (typeof v === 'string' && v.length > 0 ? v.slice(0, max || 20000) : null);
const ID = (v) => (typeof v === 'string' && UUID.test(v) ? v.toLowerCase() : null);
const N = (v) => { if (v === null || v === undefined || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const I = (v, min, max) => { const n = N(v); if (n === null) return null; const k = Math.trunc(n); return k >= min && k <= max ? k : null; };
const B = (v) => (typeof v === 'boolean' ? v : null);
const J = (v) => (v !== null && typeof v === 'object' ? v : null);
function D(v) { if (typeof v !== 'string' && !(v instanceof Date)) return null; const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString() : null; }
const rotuloVF = (v) => (v === true ? 'Verdadeiro' : v === false ? 'Falso' : null);
const ROT_NOTA = { 1: 'Errei', 2: 'Difícil', 3: 'Bom', 4: 'Fácil' };

// Agrupa linhas com o mesmo conjunto de colunas: um upsert parcial só atualiza as colunas que vieram.
function grupos(rows) {
  const m = new Map();
  for (const r of rows) {
    const k = Object.keys(r).sort().join(',');
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return [...m.values()];
}

// Dentro do lote, o evento mais recente de cada id vence, campo a campo.
function juntar(mapa, id, campos) {
  mapa.set(id, Object.assign(mapa.get(id) || {}, campos));
}

// Linha da tabela questoes a partir de uma questão do aparelho (ou do evento de resposta, que traz a mesma forma).
function linhaQuestao(q, id, disp, ts) {
  const c = {
    id, topico_id: ID(q.topico_id), janela: T(q.janela, 200), enunciado: T(q.enunciado), alternativas: J(q.alternativas),
    correta: I(q.correta_idx !== undefined ? q.correta_idx : q.correta, 0, 4), porques: J(q.porques), truque: T(q.truque, 40), tema: T(q.tema, 200),
    fonte: J(q.fonte), origem: T(q.origem, 20) || 'ia', familia: T(q.familia, 80), semente: I(q.semente, 0, 4294967295),
    assinatura: T(q.assinatura, 200), modelo: T(q.modelo, 100), criada_em: D(q.criada_em), dispositivo: disp, atualizado_em: ts,
    // Questão de cálculo: resolução e verificação (o aparelho novo precisa delas para mostrar a resolução).
    extra: (Array.isArray(q.resolucao) || typeof q.verificacao === 'string') ? { resolucao: Array.isArray(q.resolucao) ? q.resolucao : [], verificacao: typeof q.verificacao === 'string' ? q.verificacao : '' } : null
  };
  // Campos ausentes não entram: o upsert não pode apagar o que o evento de criação já gravou.
  for (const k of Object.keys(c)) if (c[k] === null) delete c[k];
  return c;
}

function registros(linhas) {
  const R = {
    missoes: new Map(), respostas: new Map(), erros: new Map(), errosPatch: new Map(), redacoes: new Map(),
    versoes: new Map(), sugeridos: new Map(), sugeridosPatch: new Map(), dias: new Map(),
    cartoesNovos: new Map(), cartoesExtras: new Map(), cartoesRemovidos: new Map(), faladas: new Map(), duvidas: new Map(), questoes: new Map(), materiais: new Map()
  };
  for (const l of linhas) {
    const p = l.payload || {}, ts = l.ocorrido_em, disp = l.dispositivo || null;
    const em = D(p.em) || ts;
    switch (l.tipo) {
      case 'mapa_gerado': {
        const id = T(p.id, 300), tid = ID(p.topico_id); if (!id || !tid) break;
        // juntar (e não set): o evento material_flags da mesma janela, no mesmo lote, não pode ser perdido.
        juntar(R.materiais, id, {
          id, topico_id: tid, janela: I(p.janela, 0, 100000) || 0, chave: T(p.chave, 400), total_janelas: I(p.total_janelas, 0, 100000),
          disciplina: T(p.disciplina, 200), topico: T(p.topico, 200), mapa: J(p.mapa), modelo: T(p.modelo, 100),
          gerado_em: D(p.em) || ts, dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      case 'material_flags': {
        // A janela já teve cartões e/ou questões gerados. Só sobe o que é verdadeiro (nunca desfaz), e a linha pode nascer aqui sem o mapa.
        const id = T(p.id, 300), tid = ID(p.topico_id); if (!id || !tid) break;
        const c = { id, topico_id: tid, janela: I(p.janela, 0, 100000) || 0, atualizado_em: ts };
        if (p.cartoes === true) c.cartoes = true;
        if (p.questoes === true) c.questoes = true;
        const nc = I(p.n_cartoes, 0, 100000); if (nc !== null) c.n_cartoes = nc;
        if (T(p.chave, 400)) c.chave = T(p.chave, 400);
        if (I(p.total_janelas, 0, 100000) !== null) c.total_janelas = I(p.total_janelas, 0, 100000);
        juntar(R.materiais, id, c);
        break;
      }
      case 'aula_gerada': {
        // A aula viaja no mesmo registro da janela (tabela materiais, coluna aula), ao lado do mapa: `juntar` não apaga o que o mapa já gravou.
        const id = T(p.id, 300), tid = ID(p.topico_id); if (!id || !tid || !J(p.aula)) break;
        juntar(R.materiais, id, {
          id, topico_id: tid, janela: I(p.janela, 0, 100000) || 0, chave: T(p.chave, 400), total_janelas: I(p.total_janelas, 0, 100000),
          disciplina: T(p.disciplina, 200), topico: T(p.topico, 200), aula: J(p.aula), dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      case 'missao_salva': {
        const id = ID(p.id); if (!id) break;
        R.missoes.set(id, {
          id, topico_id: ID(p.topico_id), disciplina: T(p.disciplina, 200), topico: T(p.topico, 200),
          parte: I(p.parte, 0, 100000), total_partes: I(p.total, 0, 100000), fase: T(p.fase, 40), rodada: I(p.rodada, 0, 100000),
          modelo_mapa: T(p.modelo_mapa, 100), modelo_questoes: T(p.modelo_questoes, 100),
          mapa: J(p.mapa), vf: J(p.vf), sim: J(p.sim), q: J(p.q), resultado: J(p.resultado),
          preparada_em: D(p.preparada_em), iniciada_em: D(p.iniciada_em), concluida: p.concluida === true,
          concluida_em: D(p.concluida_em), dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      case 'vf_resposta': {
        R.respostas.set(l.id, {
          id: l.id, tipo: 'vf', topico_id: ID(p.topico_id), missao_id: ID(p.missao_id), ocorrido_em: ts,
          correta: B(p.ok), enunciado: T(p.afirmacao), marcada: rotuloVF(p.marcou), gabarito: rotuloVF(p.gabarito),
          explicacao: T(p.porque), tempo_ms: I(p.tempo_ms, 0, 2147483647), dados: p, dispositivo: disp
        });
        break;
      }
      case 'sim_resposta': {
        R.respostas.set(l.id, {
          id: l.id, tipo: 'simulado', topico_id: ID(p.topico_id), missao_id: ID(p.missao_id), ocorrido_em: ts,
          correta: B(p.ok), enunciado: T(p.enunciado), marcada: T(p.marcada_texto), gabarito: T(p.correta_texto),
          explicacao: T(p.porque), tempo_ms: I(p.tempo_ms, 0, 2147483647), dados: p, dispositivo: disp
        });
        break;
      }
      case 'questao_criada': {
        // Lote de questões novas do banco. Idempotente: upsert por id.
        for (const q of (Array.isArray(p.questoes) ? p.questoes : [])) {
          const id = q && ID(q.id); if (!id) continue;
          juntar(R.questoes, id, linhaQuestao(q, id, disp, ts));
        }
        break;
      }
      case 'questao_respondida': {
        const qid = ID(p.id);
        R.respostas.set(l.id, {
          id: l.id, tipo: 'questao', topico_id: ID(p.topico_id), missao_id: ID(p.missao_id), ocorrido_em: ts,
          correta: B(p.correta), enunciado: T(p.enunciado), marcada: T(p.marcada_texto), gabarito: T(p.correta_texto),
          explicacao: T(p.porque), tempo_ms: I(p.tempo_ms, 0, 2147483647), dados: p, dispositivo: disp
        });
        // A resposta carrega a questão inteira: se o lote de criação não chegou, a linha nasce aqui. O estado vai junto.
        if (qid) {
          const c = linhaQuestao(Object.assign({}, p, { id: qid }), qid, disp, ts);
          c.estado = J(p.estado); c.vista = I(p.vista, 0, 1000000) || 0;
          c.ultima = { marcada: I(p.marcada, 0, 4), correta: B(p.correta), em: ts };
          juntar(R.questoes, qid, c);
        }
        break;
      }
      case 'questao_removida': {
        const id = ID(p.id); if (!id) break;
        juntar(R.questoes, id, { id, removida_em: ts, atualizado_em: ts });
        break;
      }
      case 'cartao_avaliado': {
        const c = J(p.cartao) || {}, nota = I(p.nota, 1, 4);
        R.respostas.set(l.id, {
          id: l.id, tipo: 'cartao', topico_id: ID(p.topico_id) || ID(c.topico_id), missao_id: ID(p.missao_id), ocorrido_em: ts,
          correta: nota === null ? null : nota >= 3, enunciado: T(c.frente), marcada: nota === null ? null : ROT_NOTA[nota],
          gabarito: T(c.verso), explicacao: null, tempo_ms: I(p.tempo_ms, 0, 2147483647), dados: p, dispositivo: disp
        });
        const cid = ID(c.id);
        if (cid && (ID(p.topico_id) || p.fonte)) juntar(R.cartoesExtras, cid, { topico_id: ID(p.topico_id), fonte: J(p.fonte) });
        break;
      }
      case 'erro_registrado': {
        const id = ID(p.id); if (!id) break;
        R.erros.set(id, {
          id, tipo: T(p.tipo, 20), topico_id: ID(p.topico_id) || ID(p.topico), missao_id: ID(p.missao_id),
          ocorrido_em: D(p.t) || ts, enunciado: T(p.enunciado), pensou: T(p.pensou), certo: T(p.certo), fonte: T(p.fonte),
          caixa: T(p.caixa, 40), truque: T(p.truque, 40), resolvido: p.resolvido === true, dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      case 'erro_classificado': {
        const id = ID(p.id); if (!id) break;
        const c = { caixa: T(p.caixa, 40), truque: T(p.truque, 40), atualizado_em: ts };
        if (typeof p.resolvido === 'boolean') c.resolvido = p.resolvido;
        juntar(R.errosPatch, id, c);
        break;
      }
      case 'redacao_proposta': {
        const id = ID(p.id); if (!id) break;
        const pr = J(p.proposta), tid = ID(p.topico_id);
        juntar(R.redacoes, id, {
          id, modo: T(p.modo, 20) || (tid ? 'tecnica' : 'redacao'), topico_id: tid,
          titulo: T(pr && pr.titulo, 300) || T(p.titulo, 300), tema: T(pr && pr.tema, 1000),
          proposta: pr, dados_proposta: p, modelo_proposta: T(p.modelo, 100), reserva_proposta: B(p.reserva),
          proposta_em: em, dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      case 'redacao_avaliada': {
        const id = ID(p.id); if (!id) break;
        const av = J(p.avaliacao) || {};
        const c = {
          id, texto: T(p.texto, 100000), avaliacao: J(p.avaliacao), dados_avaliacao: p,
          nota_total: N(av.nota_total !== undefined ? av.nota_total : p.nota_total),
          nota_maxima: N(av.nota_maxima !== undefined ? av.nota_maxima : p.nota_maxima),
          linhas: I(p.linhas, 0, 100000), modelo_correcao: T(p.modelo, 100), reserva_correcao: B(p.reserva),
          motivo_reserva: T(p.motivo_reserva, 500), avaliada_em: em, dispositivo: disp, atualizado_em: ts
        };
        // Evento sem texto nem correção (formato antigo) não pode apagar o que já foi gravado.
        if (c.texto === null) delete c.texto;
        if (c.avaliacao === null) { delete c.avaliacao; }
        if (c.dados_avaliacao === null) delete c.dados_avaliacao;
        juntar(R.redacoes, id, c);
        break;
      }
      case 'redacao_melhorada': {
        const id = ID(p.id), rid = ID(p.redacao_id); if (!id || !rid) break;
        R.versoes.set(id, {
          id, redacao_id: rid, texto_melhorado: T(p.texto_melhorado, 100000), alteracoes: J(p.alteracoes),
          parecer: T(p.parecer, 40), parecer_texto: T(p.parecer_texto, 4000), modelo: T(p.modelo, 100), reserva: B(p.reserva),
          dados: p, criado_em_app: em, dispositivo: disp
        });
        break;
      }
      case 'cartao_sugerido': {
        const id = ID(p.id); if (!id) break;
        R.sugeridos.set(id, {
          id, topico_id: ID(p.topico_id), frente: T(p.frente, 4000), verso: T(p.verso, 8000), citacao: T(p.citacao, 4000),
          arquivo: T(p.arquivo, 300), pagina: I(p.pagina, 0, 100000), origem: T(p.origem, 20) || 'ia',
          gerado_em: D(p.gerado_em) || ts, situacao: 'pendente', dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      case 'cartao_descartado': {
        const id = ID(p.id); if (!id) break;
        juntar(R.sugeridosPatch, id, { situacao: 'descartada', decidido_em: ts, atualizado_em: ts });
        break;
      }
      case 'cartao_criado': {
        const id = ID(p.id); if (!id) break;
        juntar(R.sugeridosPatch, id, {
          situacao: 'aprovada', decidido_em: ts, frente_final: T(p.frente, 4000), verso_final: T(p.verso, 8000),
          editada: B(p.editado), atualizado_em: ts
        });
        const f = J(p.fsrs), disciplina = T(p.disciplina, 200), frente = T(p.frente, 4000), verso = T(p.verso, 8000);
        if (f && disciplina && frente && verso) {
          R.cartoesNovos.set(id, { p_id: id, p_disciplina: disciplina, p_topico: T(p.topico, 200), p_frente: frente, p_verso: verso, p_fsrs: f, p_ts: ts });
          juntar(R.cartoesExtras, id, { topico_id: ID(p.topico_id), fonte: J(p.fonte), origem: T(p.origem, 20) });
        }
        break;
      }
      case 'cartao_removido': {
        const id = ID(p.id); if (id) R.cartoesRemovidos.set(id, { removido_em: ts });
        break;
      }
      case 'dia_descanso': {
        if (typeof p.dia === 'string' && DIA.test(p.dia)) juntar(R.dias, p.dia + ':d', { dia: p.dia, descanso: p.desfeito !== true, atualizado_em: ts });
        break;
      }
      case 'dia_concluido': {
        if (typeof p.dia === 'string' && DIA.test(p.dia)) juntar(R.dias, p.dia + ':e', { dia: p.dia, estudado: true, atualizado_em: ts });
        break;
      }
      case 'missao_concluida': {
        if (typeof p.dia === 'string' && DIA.test(p.dia)) juntar(R.dias, p.dia + ':e', { dia: p.dia, estudado: true, atualizado_em: ts });
        break;
      }
      case 'resposta_falada': {
        // O mesmo id volta quando o Gabriel escolhe a nota final: o evento mais recente completa a linha.
        const id = ID(p.id); if (!id) break;
        const av = J(p.avaliacao) || {};
        const c = {
          id, cartao_id: ID(p.cartao_id), topico_id: ID(p.topico_id), frente: T(p.frente, 4000), verso: T(p.verso, 8000),
          transcricao: T(p.transcricao, 8000), origem: T(p.origem, 30), editada: B(p.editada), automatica: B(p.auto),
          proximidade: I(av.proximidade, 0, 100), veredito: T(av.veredito, 20), avaliacao: J(p.avaliacao),
          nota_sugerida: I(av.nota_sugerida !== undefined ? av.nota_sugerida : p.nota_sugerida, 1, 4), modelo: T(p.modelo, 100), reserva: B(p.reserva),
          fonte: J(p.fonte), ocorrido_em: em, dispositivo: disp, atualizado_em: ts
        };
        const nf = I(p.nota_final, 1, 4);
        if (nf !== null) c.nota_final = nf;
        juntar(R.faladas, id, c);
        break;
      }
      case 'duvida_tirada': {
        const id = ID(p.id); if (!id) break;
        const tr = Array.isArray(p.trocas) ? p.trocas : [];
        R.duvidas.set(id, {
          id, tipo: T(p.tipo, 20), alvo_id: T(p.alvo_id, 80), topico_id: ID(p.topico_id), contexto: J(p.contexto), trocas: tr.length ? tr : null,
          total_trocas: tr.length, ocorrido_em: em, dispositivo: disp, atualizado_em: ts
        });
        break;
      }
      default: break;
    }
  }
  return R;
}

// Estado FSRS de questão: "última revisão vence", como nos cartões. Dois aparelhos podem mandar respostas fora de ordem
// (um estava offline); a resposta mais antiga não pode desfazer a mais nova que o servidor já tem.
// Compara o last_review do estado guardado com o do que chega; se o guardado é mais novo, o estado (e vista, ultima) não é regravado.
async function protegerEstadoQuestoes(rows) {
  const com = rows.filter((r) => r.estado && typeof r.estado === 'object');
  if (!com.length) return rows;
  const ids = com.map((r) => r.id);
  const guardado = new Map();
  for (let i = 0; i < ids.length; i += 100) {
    const r = await rest('questoes?select=id,estado,atualizado_em&id=in.(' + ids.slice(i, i + 100).join(',') + ')', { method: 'GET' });
    const l = await r.json();
    if (Array.isArray(l)) for (const x of l) guardado.set(x.id, x);
  }
  const t = (v) => { const n = Date.parse(v); return Number.isFinite(n) ? n : 0; };
  return rows.map((r) => {
    const g = r.estado && guardado.get(r.id);
    if (!g || !g.estado) return r;
    const novo = t(r.estado.last_review), velho = t(g.estado.last_review);
    if (velho > novo || (velho === novo && (g.estado.reps || 0) > (r.estado.reps || 0))) {
      const c = Object.assign({}, r);
      delete c.estado; delete c.vista; delete c.ultima;
      if (g.atualizado_em && t(g.atualizado_em) > t(c.atualizado_em)) c.atualizado_em = g.atualizado_em;
      return c;
    }
    return r;
  });
}

// Grava tudo. `cartaoDeAvaliacao` (de api/sync.js) mantém o comportamento antigo do agendamento FSRS.
async function gravar(R) {
  const up = async (tab, rows, onConflict, prefer) => {
    for (const g of grupos(rows)) {
      await rest(tab + '?on_conflict=' + onConflict, { body: g, prefer: (prefer || 'resolution=merge-duplicates') + ',return=minimal' });
    }
  };
  const patch = (tab, id, body) => rest(tab + '?id=eq.' + id, { method: 'PATCH', body, prefer: 'return=minimal' });
  const todos = (m) => [...m.values()];
  if (R.missoes.size) await up('missoes', todos(R.missoes), 'id');
  if (R.materiais.size) await up('materiais', todos(R.materiais), 'id');
  if (R.respostas.size) await up('respostas', todos(R.respostas), 'id', 'resolution=ignore-duplicates');
  if (R.erros.size) await up('erros', todos(R.erros), 'id', 'resolution=ignore-duplicates');
  for (const [id, c] of R.errosPatch) await patch('erros', id, c);
  if (R.redacoes.size) await up('redacoes', todos(R.redacoes), 'id');
  if (R.versoes.size) await up('redacao_versoes', todos(R.versoes), 'id', 'resolution=ignore-duplicates');
  if (R.sugeridos.size) await up('cartoes_sugeridos', todos(R.sugeridos), 'id', 'resolution=ignore-duplicates');
  for (const [id, c] of R.sugeridosPatch) await patch('cartoes_sugeridos', id, c);
  if (R.dias.size) await up('dias', todos(R.dias), 'dia');
  if (R.faladas.size) await up('respostas_faladas', todos(R.faladas), 'id');
  if (R.duvidas.size) await up('duvidas', todos(R.duvidas), 'id');
  if (R.questoes.size) await up('questoes', await protegerEstadoQuestoes(todos(R.questoes)), 'id');
}

// Depois que o cartão existe na tabela cards (gravar_card), completa tópico, fonte e origem; e remoções.
async function gravarExtrasDeCartao(R) {
  const patch = (id, body) => rest('cards?id=eq.' + id, { method: 'PATCH', body, prefer: 'return=minimal' });
  for (const [id, c] of R.cartoesExtras) {
    const corpo = {};
    for (const k of Object.keys(c)) if (c[k] !== null && c[k] !== undefined) corpo[k] = c[k];
    if (Object.keys(corpo).length) await patch(id, corpo);
  }
  // atualizado_em acompanha a remoção: o recebido_em muda de qualquer jeito (gatilho), mas assim o aparelho também ordena pela data certa.
  for (const [id, c] of R.cartoesRemovidos) await patch(id, Object.assign({ atualizado_em: c.removido_em }, c));
}

module.exports = { protegerEstadoQuestoes, registros, gravar, gravarExtrasDeCartao, TIPOS_HISTORICO, limitePayload };
