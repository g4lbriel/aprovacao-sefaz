const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { lerConfig, tokenSalvo } = require('./_lib/ia/config');
const openai = require('./_lib/ia/openai');
const D = require('./_lib/ia/discursiva');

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

// Registra só o essencial: nada de token, texto do aluno ou corpo de resposta.
function logErro(err) {
  console.error('discursiva falhou', String((err && err.message) || err).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***').slice(0, 200));
}

// POST /api/discursiva
//  { acao:'proposta', modo:'redacao'|'tecnica', disciplina, topico, trechos:[{id,arquivo,pagina,texto}], evitar:[...] }
//  { acao:'avaliar', proposta:{...}, texto:'...' }
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado', mensagem: 'Acesso não autorizado. Abra o app e informe o código de acesso.' });
  const b = lerJson(req) || {};
  if (b.acao !== 'proposta' && b.acao !== 'avaliar') return responder(res, 400, { ok: false, erro: 'acao_invalida', mensagem: 'Ação inválida.' });

  let entrada, sistema, usuario, montar;
  if (b.acao === 'proposta') {
    entrada = D.validarEntradaProposta(b);
    if (entrada.erro) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: entrada.erro });
    const eixo = D.CONFIG.EIXOS_REDACAO[Math.floor(Math.random() * D.CONFIG.EIXOS_REDACAO.length)];
    sistema = D.sistemaProposta(entrada.modo);
    usuario = D.usuarioProposta(entrada, eixo);
    montar = (dados) => D.montarProposta(dados, entrada.modo, entrada);
  } else {
    entrada = D.validarEntradaAvaliar(b);
    if (entrada.erro) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: entrada.erro });
    const { proposta, texto } = entrada;
    // Texto curto demais: nem chama a IA.
    if (D.textoCurto(texto, proposta.modo)) return responder(res, 200, { ok: false, erro: 'texto_curto', mensagem: D.mensagemTextoCurto(proposta.modo) });
    sistema = D.sistemaAvaliacao(proposta.modo);
    usuario = D.usuarioAvaliacao(proposta, texto, D.contarTexto(texto, proposta.formato));
    montar = (dados) => D.montarAvaliacao(dados, proposta, texto);
  }

  try {
    const c = await lerConfig();
    const token = c && c.token_cifrado ? tokenSalvo(c) : '';
    if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Cadastre o token da IA em Ajustes.' });
    if (!c.modelo_principal || !c.modelo_fallback) return responder(res, 200, { ok: false, erro: 'sem_modelos', mensagem: 'Escolha o modelo principal e o de reserva em Ajustes.' });
    const r = await rodarModelos(c, token, sistema, usuario, montar);
    if (!r.ok) return responder(res, 200, r);
    const corpo = { ok: true, modelo: r.modelo, reserva: r.reserva, motivo_reserva: r.motivo_reserva };
    if (b.acao === 'proposta') corpo.proposta = r.resultado.proposta;
    else corpo.avaliacao = r.resultado.avaliacao;
    return responder(res, 200, corpo);
  } catch (err) {
    logErro(err);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
