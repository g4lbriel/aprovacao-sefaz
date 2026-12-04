const openai = require('./openai');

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

module.exports = { rodarModelos };
