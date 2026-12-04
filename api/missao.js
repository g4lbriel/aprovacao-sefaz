const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { lerConfig, tokenSalvo } = require('./_lib/ia/config');
const openai = require('./_lib/ia/openai');
const M = require('./_lib/ia/missao');
const A = require('./_lib/ia/aula');
const { rodarModelos: rodarModelosAula } = require('./_lib/ia/rodar');

// Tenta o modelo principal e, se falhar de forma recuperável (ou se a resposta não passar na conferência),
// o de reserva. `montar` recebe o JSON da IA e devolve { erro } ou o resultado já conferido.
async function rodarModelos(c, token, sistema, usuario, montar) {
  const inicio = Date.now();
  let falhaPrincipal = null;
  for (const [modelo, reserva] of [[c.modelo_principal, false], [c.modelo_fallback, true]]) {
    const resta = 55000 - (Date.now() - inicio);
    if (resta < 8000) break;
    const r = await openai.gerarJson(token, modelo, sistema, usuario, reserva ? resta : Math.min(40000, resta - 8000));
    let motivo;
    if (r.ok) {
      const v = montar(r.dados);
      if (!v.erro) return { ok: true, modelo, reserva, motivo_reserva: reserva ? falhaPrincipal : null, resultado: v };
      motivo = v.erro;
    } else {
      if (!r.recuperavel) return r;
      motivo = r.mensagem;
    }
    if (!reserva) falhaPrincipal = motivo;
  }
  return { ok: false, erro: 'falha_geral', mensagem: 'Os dois modelos falharam. ' + (falhaPrincipal || '') + ' Tente de novo em instantes.' };
}

// Registra só o essencial: nada de token, texto dos arquivos ou corpo de resposta.
function logErro(err) {
  console.error('missao falhou', String((err && err.message) || err).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***').slice(0, 200));
}

// Ação 'aula': mesmo caminho do mapa (token, modelos, principal e depois reserva), com a conferência de api/_lib/ia/aula.js.
async function aula(req, res, b) {
  const e = A.validarEntrada(b);
  if (e.erro) return responder(res, 400, { ok: false, erro: e.codigo || 'entrada_invalida', mensagem: e.erro });
  try {
    const c = await lerConfig();
    const token = c && c.token_cifrado ? tokenSalvo(c) : '';
    if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Cadastre o token da IA em Ajustes.' });
    if (!c.modelo_principal || !c.modelo_fallback) return responder(res, 200, { ok: false, erro: 'sem_modelos', mensagem: 'Escolha o modelo principal e o de reserva em Ajustes.' });
    const r = await rodarModelosAula(c, token, A.sistemaAula(), A.usuarioAula(e), (dados) => A.montarAula(dados, e));
    if (!r.ok) {
      // falha clara: poucas telas válidas nos dois modelos (o app segue só com o mapa) ou falha geral
      const insuf = r.erro === 'falha_geral' && /poucas telas|sem prática/.test(r.mensagem || '');
      return responder(res, 200, insuf ? { ok: false, erro: 'aula_insuficiente', mensagem: r.mensagem } : r);
    }
    const v = r.resultado;
    return responder(res, 200, { ok: true, modelo: r.modelo, reserva: r.reserva, motivo_reserva: r.motivo_reserva, aula: Object.assign({}, v.aula, { modelo: r.modelo }), descartados: v.descartados, avisos: v.avisos });
  } catch (err) {
    logErro(err);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
}

// POST /api/missao
//  { acao:'mapa', disciplina, topico, parte?:{n,total}, trechos:[{id,arquivo,pagina,texto}] }
//  { acao:'aula', disciplina, topico, parte?:{n,total}, trechos:[{id,arquivo,pagina,texto}], evitar:[enunciados de questões e frentes de cartões] }
//  A aula guiada (api/_lib/ia/aula.js) vem como dados de telas e diagramas, já conferidos por código; falha clara quando poucas telas passam.
//  As questões (estilo Cesgranrio) ficam em /api/questoes.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado', mensagem: 'Acesso não autorizado. Abra o app e informe o código de acesso.' });
  const corpoReq = lerJson(req) || {};
  if (corpoReq.acao === 'aula') return aula(req, res, corpoReq);
  const e = M.validarEntrada(corpoReq);
  if (e.erro) return responder(res, 400, { ok: false, erro: e.codigo || 'entrada_invalida', mensagem: e.erro });
  const sistema = M.sistemaMapa();
  const usuario = M.usuarioMapa(e);
  const montar = (dados) => M.montarMapa(dados, e);
  try {
    const c = await lerConfig();
    const token = c && c.token_cifrado ? tokenSalvo(c) : '';
    if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Cadastre o token da IA em Ajustes.' });
    if (!c.modelo_principal || !c.modelo_fallback) return responder(res, 200, { ok: false, erro: 'sem_modelos', mensagem: 'Escolha o modelo principal e o de reserva em Ajustes.' });
    const r = await rodarModelos(c, token, sistema, usuario, montar);
    if (!r.ok) return responder(res, 200, r);
    const v = r.resultado;
    const corpo = { ok: true, modelo: r.modelo, reserva: r.reserva, motivo_reserva: r.motivo_reserva };
    corpo.mapa = v.mapa;
    corpo.descartados = v.descartados;
    return responder(res, 200, corpo);
  } catch (err) {
    logErro(err);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
