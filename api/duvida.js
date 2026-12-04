const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { lerConfig, tokenSalvo } = require('./_lib/ia/config');
const openai = require('./_lib/ia/openai');
const D = require('./_lib/ia/duvida');

// Tenta o modelo principal e, se ele falhar (erro, tempo, JSON ou conferência inválida), o de reserva.
async function rodar(c, token, sistema, usuario, conferir) {
  const inicio = Date.now();
  let falhaPrincipal = null;
  for (const [modelo, reserva] of [[c.modelo_principal, false], [c.modelo_fallback, true]]) {
    const resta = 55000 - (Date.now() - inicio);
    if (resta < 8000) break;
    const r = await openai.gerarJson(token, modelo, sistema, usuario, reserva ? resta : Math.min(40000, resta - 8000));
    if (r.ok) {
      const v = conferir(r.dados);
      if (v.ok) return { ok: true, modelo, reserva, motivo_reserva: reserva ? falhaPrincipal : null, v };
      if (!reserva) falhaPrincipal = 'A resposta do modelo veio fora do formato esperado.';
      continue;
    }
    if (!r.recuperavel) return r;
    if (!reserva) falhaPrincipal = r.mensagem;
  }
  return { ok: false, erro: 'falha_geral', mensagem: 'Os dois modelos falharam. ' + (falhaPrincipal || '') + ' Tente de novo em instantes.' };
}

// POST /api/duvida
//  { acao:'comparar', frente, verso, resposta_falada, fonte?:{citacao,trecho,arquivo,pagina}, topico? } -> { ok, avaliacao, modelo, reserva }
//  { acao:'duvida', contexto:{tipo:'cartao'|'questao',...}, fonte?, duvida, historico?:[{duvida,resposta}] } -> { ok, resposta, base_no_material, trecho_citado, sugestao_de_cartao }
// O texto falado, o do cartão e o da dúvida são tratados como dado, nunca como instrução.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req) || {};
  if (b.acao !== 'comparar' && b.acao !== 'duvida') return responder(res, 400, { ok: false, erro: 'acao_invalida' });
  const comparar = b.acao === 'comparar';
  const e = comparar ? D.validarComparar(b) : D.validarDuvida(b);
  if (e.erro) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: e.erro });
  try {
    const c = await lerConfig();
    const token = c && c.token_cifrado ? tokenSalvo(c) : '';
    if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Cadastre o token da IA em Ajustes.' });
    if (!c.modelo_principal || !c.modelo_fallback) return responder(res, 200, { ok: false, erro: 'sem_modelos', mensagem: 'Escolha o modelo principal e o de reserva em Ajustes.' });
    const r = comparar
      ? await rodar(c, token, D.SISTEMA_COMPARAR, D.montarComparar(e), (d) => D.validarSaidaComparar(d))
      : await rodar(c, token, D.SISTEMA_DUVIDA, D.montarDuvida(e), (d) => D.validarSaidaDuvida(d, e));
    if (!r.ok) return responder(res, 200, r);
    const base = { ok: true, modelo: r.modelo, reserva: r.reserva, motivo_reserva: r.motivo_reserva };
    return responder(res, 200, comparar ? Object.assign(base, { avaliacao: r.v.avaliacao }) : Object.assign(base, r.v.resposta));
  } catch (err) {
    console.error('duvida falhou', err && err.message);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
