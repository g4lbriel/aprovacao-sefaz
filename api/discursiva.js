const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { lerConfig, tokenSalvo } = require('./_lib/ia/config');
const openai = require('./_lib/ia/openai');
const D = require('./_lib/ia/discursiva');
const M = require('./_lib/ia/melhoria');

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
//  { acao:'proposta', disciplina?, topico?, trechos?:[{id,arquivo,pagina,texto}], evitar:[...] }
//  { acao:'avaliar', proposta:{...}, texto:'...' }
//  { acao:'melhorar', proposta:{...}, texto:'...', avaliacao:{...} }
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado', mensagem: 'Acesso não autorizado. Abra o app e informe o código de acesso.' });
  const b = lerJson(req) || {};
  if (!['proposta', 'avaliar', 'melhorar'].includes(b.acao)) return responder(res, 400, { ok: false, erro: 'acao_invalida', mensagem: 'Ação inválida.' });

  let entrada, sistema, usuario, montar;
  if (b.acao === 'proposta') {
    entrada = D.validarEntradaProposta(b);
    if (entrada.erro) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: entrada.erro });
    const tema = D.CONFIG.TEMAS_TI[Math.floor(Math.random() * D.CONFIG.TEMAS_TI.length)];
    sistema = D.sistemaProposta();
    usuario = D.usuarioProposta(entrada, tema);
    montar = (dados) => D.montarProposta(dados, entrada);
  } else if (b.acao === 'avaliar') {
    entrada = D.validarEntradaAvaliar(b);
    if (entrada.erro) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: entrada.erro });
    const { proposta, texto } = entrada;
    // Texto curto demais: nem chama a IA.
    if (D.textoCurto(texto)) return responder(res, 200, { ok: false, erro: 'texto_curto', mensagem: D.mensagemTextoCurto() });
    sistema = D.sistemaAvaliacao();
    usuario = D.usuarioAvaliacao(proposta, texto, D.contarTexto(texto, proposta.formato));
    montar = (dados) => D.montarAvaliacao(dados, proposta, texto);
  } else {
    entrada = M.validarEntradaMelhorar(b);
    if (entrada.erro) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: entrada.erro });
    const { proposta, texto, avaliacao } = entrada;
    // Base fraca demais: orientações em vez de reescrita, decidido por código, sem chamar a IA.
    const fraco = M.textoFraco(texto, avaliacao);
    if (fraco) return responder(res, 200, Object.assign({ ok: true, modelo: null, reserva: false, motivo_reserva: null }, M.respostaTextoFraco(fraco.motivo, avaliacao)));
    sistema = M.sistemaMelhoria();
    usuario = M.usuarioMelhoria(proposta, texto, avaliacao);
    montar = (dados) => M.montarMelhoria(dados, texto, proposta, avaliacao);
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
    else if (b.acao === 'avaliar') corpo.avaliacao = r.resultado.avaliacao;
    else corpo.melhoria = r.resultado.melhoria;
    return responder(res, 200, corpo);
  } catch (err) {
    logErro(err);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
