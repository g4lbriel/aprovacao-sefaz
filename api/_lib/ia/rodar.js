const openai = require('./openai');

// Orçamento de tempo de uma chamada à IA (a função da Vercel tem maxDuration em vercel.json; o total fica abaixo dele).
const TEMPO = {
  padrao: { total: 55000, principal: 40000, folga: 8000 },
  // mapa e aula: respostas longas, com segunda passada no mapa (api/missao.js, maxDuration 120)
  longo: { total: 110000, principal: 75000, folga: 10000 },
};

// Tenta o modelo principal e, se falhar de forma recuperável (ou se a resposta não passar na conferência),
// o de reserva. `montar` recebe o JSON da IA e devolve { erro } ou o resultado já conferido.
async function rodarModelos(c, token, sistema, usuario, montar, tempo) {
  const T = tempo || TEMPO.padrao;
  const inicio = Date.now();
  let falhaPrincipal = null;
  for (const [modelo, reserva] of [[c.modelo_principal, false], [c.modelo_fallback, true]]) {
    const resta = T.total - (Date.now() - inicio);
    if (resta < T.folga) break;
    const r = await openai.gerarJson(token, modelo, sistema, usuario, reserva ? resta : Math.min(T.principal, resta - T.folga));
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

module.exports = { rodarModelos, TEMPO };
