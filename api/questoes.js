const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { lerConfig, tokenSalvo } = require('./_lib/ia/config');
const { rodarModelos } = require('./_lib/ia/rodar');
const Q = require('./_lib/ia/questoes');

// Registra só o essencial: nada de token, texto dos arquivos ou corpo de resposta.
function logErro(err) {
  console.error('questoes falhou', String((err && err.message) || err).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***').slice(0, 200));
}

// POST /api/questoes
//  { disciplina, topico, parte?:{n,total}, trechos:[{id,arquivo,pagina,texto}], evitar:[enunciados e frentes de cartões],
//    quantidade?:1..6 (padrão 6), foco?:[ids de trecho a priorizar], variacao?:número da chamada }
// Devolve { ok, questoes:[{enunciado,alternativas[5],correta,porques[5],truque,tema,fonte:{trecho,arquivo,pagina,citacao}}],
//           repetidas, descartados, modelo, reserva }. Lista vazia com `repetidas` > 0 quer dizer que só vieram repetições.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado', mensagem: 'Acesso não autorizado. Abra o app e informe o código de acesso.' });
  const e = Q.validarEntrada(lerJson(req) || {});
  if (e.erro) return responder(res, 400, { ok: false, erro: e.codigo || 'entrada_invalida', mensagem: e.erro });
  try {
    const c = await lerConfig();
    const token = c && c.token_cifrado ? tokenSalvo(c) : '';
    if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Cadastre o token da IA em Ajustes.' });
    if (!c.modelo_principal || !c.modelo_fallback) return responder(res, 200, { ok: false, erro: 'sem_modelos', mensagem: 'Escolha o modelo principal e o de reserva em Ajustes.' });
    const r = await rodarModelos(c, token, Q.sistemaQuestoes(), Q.usuarioQuestoes(e), (dados) => Q.montarQuestoes(dados, e));
    if (!r.ok) return responder(res, 200, r);
    const v = r.resultado;
    return responder(res, 200, { ok: true, modelo: r.modelo, reserva: r.reserva, motivo_reserva: r.motivo_reserva, questoes: v.questoes, repetidas: v.repetidas, descartados: v.descartados });
  } catch (err) {
    logErro(err);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
