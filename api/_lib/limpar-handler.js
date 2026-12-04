const { tokenValido, lerJson, responder } = require('./auth');
const L = require('./limpeza');

// POST /api/ia { acao:'limpar', epoca:'zero_2', dispositivo }
// Apaga todo o conteúdo no servidor (tabelas de conteúdo e objetos do bucket "arquivos"), uma única vez por época.
// Se a época já foi aplicada (por qualquer aparelho), não apaga de novo: o que outro aparelho subiu depois fica. Nunca toca em config_ia.
// Chamado por api/ia.js (o plano da Vercel aceita no máximo 12 funções, por isso não é uma rota própria).
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req);
  if (!b || b.acao !== 'limpar') return responder(res, 400, { ok: false, erro: 'pedido_invalido' });
  const epoca = typeof b.epoca === 'string' ? b.epoca : '';
  if (!L.EPOCAS.includes(epoca)) return responder(res, 400, { ok: false, erro: 'epoca_desconhecida' });
  const disp = typeof b.dispositivo === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(b.dispositivo) ? b.dispositivo : null;
  try {
    let linha = await L.lerEpoca(epoca);
    if (linha && linha.concluida_em) return responder(res, 200, { ok: true, ja_aplicada: true });
    if (!linha) {
      const ganhou = await L.reservarEpoca(epoca, disp);
      if (!ganhou) {
        linha = await L.lerEpoca(epoca);
        if (linha && linha.concluida_em) return responder(res, 200, { ok: true, ja_aplicada: true });
      }
    }
    // Começada e não concluída: só retoma o mesmo aparelho (ou depois de um tempo sem notícia do outro).
    if (linha && !(disp && linha.dispositivo === disp) && Date.now() - Date.parse(linha.iniciada_em) < L.STALE_MS) {
      return responder(res, 409, { ok: false, erro: 'em_andamento', mensagem: 'Outro aparelho está limpando agora. Tente de novo em instantes.' });
    }
    const r = await L.apagarTudo();
    await L.concluirEpoca(epoca);
    responder(res, 200, { ok: true, ja_aplicada: false, tabelas: r.tabelas.length, arquivos: r.arquivos });
  } catch (err) {
    console.error('limpar falhou', String((err && err.message) || err).slice(0, 200));
    responder(res, 502, { ok: false, erro: 'falha_limpeza', mensagem: 'Não foi possível limpar o servidor agora.' });
  }
};
