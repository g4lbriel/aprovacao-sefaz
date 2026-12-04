const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { lerConfig, tokenSalvo, TRANSCRICAO } = require('./_lib/ia/config');
const openai = require('./_lib/ia/openai');

// A Vercel aceita até 4,5 MB por requisição. O áudio vai em base64 (cresce um terço), então o teto é 4 MB de texto,
// uns 3 MB de áudio. O aparelho grava em segmentos curtos para ficar bem abaixo disso.
const MAX_BASE64 = 4000000;
const MAX_DURACAO = 600;
const TIPOS = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'mp4', 'audio/x-m4a': 'm4a', 'audio/m4a': 'm4a', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav' };

// POST /api/transcrever { audio: base64, mime, duracao } -> { ok, texto }
// O texto devolvido não é guardado aqui: vai ao aparelho, que o registra no fluxo normal de eventos do campo.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req) || {};
  if (typeof b.audio !== 'string' || !b.audio) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: 'Faltou o áudio.' });
  if (b.audio.length > MAX_BASE64) return responder(res, 413, { ok: false, erro: 'audio_grande', mensagem: 'O áudio passa do limite de 4 MB por envio. Grave em partes menores.' });
  const mime = String(b.mime || '').split(';')[0].trim().toLowerCase();
  const ext = TIPOS[mime];
  if (!ext) return responder(res, 400, { ok: false, erro: 'tipo_invalido', mensagem: 'Tipo de áudio não aceito.' });
  const duracao = Number(b.duracao);
  if (b.duracao !== undefined && (!Number.isFinite(duracao) || duracao < 0 || duracao > MAX_DURACAO)) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: 'Duração inválida.' });
  const buffer = Buffer.from(b.audio, 'base64');
  if (!buffer.length) return responder(res, 400, { ok: false, erro: 'entrada_invalida', mensagem: 'Áudio vazio.' });
  try {
    const c = await lerConfig();
    const token = c && c.token_cifrado ? tokenSalvo(c) : '';
    if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Cadastre o token da IA em Ajustes.' });
    const inicio = Date.now();
    let falhaPrincipal = null;
    for (const [modelo, reserva] of [[TRANSCRICAO.principal, false], [TRANSCRICAO.reserva, true]]) {
      const resta = 55000 - (Date.now() - inicio);
      if (resta < 6000) break;
      const r = await openai.transcrever(token, modelo, buffer, mime, ext, TRANSCRICAO.idioma, reserva ? resta : Math.min(35000, resta - 6000));
      if (r.ok) return responder(res, 200, { ok: true, texto: r.texto, modelo, reserva });
      if (!r.recuperavel) return responder(res, 200, { ok: false, erro: r.erro, mensagem: r.mensagem });
      if (!reserva) falhaPrincipal = r.mensagem;
    }
    return responder(res, 200, { ok: false, erro: 'falha_geral', mensagem: 'Os dois modelos de transcrição falharam. ' + (falhaPrincipal || '') });
  } catch (err) {
    console.error('transcrever falhou', err && err.message);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
