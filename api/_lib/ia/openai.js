// Adaptador do provedor OpenAI. Cada provedor expõe a mesma interface; por enquanto só listarModelos.
const BASE = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');

// Fora da lista: modelos que não conversam por texto (voz, imagem, vetores, moderação etc.).
const EXCLUIR = /embedding|tts|whisper|dall-e|moderation|realtime|audio|transcribe|image|search|instruct|davinci|babbage|computer-use|sora|omni-moderation/i;
const INCLUIR = /^(gpt-|chatgpt-|o\d)/i;

async function listarModelos(token) {
  let r;
  try {
    r = await fetch(BASE + '/models', { headers: { authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(15000) });
  } catch (e) {
    return { ok: false, erro: 'sem_resposta', mensagem: 'Não consegui falar com a OpenAI agora. Tente de novo em instantes.' };
  }
  if (r.status === 401) return { ok: false, erro: 'token_recusado', mensagem: 'A OpenAI recusou o token. Confira se ele foi copiado inteiro e se continua ativo.' };
  if (r.status === 403) return { ok: false, erro: 'token_sem_permissao', mensagem: 'O token não tem permissão para listar modelos. Em um token restrito, libere a leitura de modelos.' };
  if (r.status === 429) return { ok: false, erro: 'limite_openai', mensagem: 'A OpenAI recusou por excesso de uso ou falta de crédito na conta (erro 429).' };
  if (!r.ok) return { ok: false, erro: 'falha_openai', mensagem: 'A OpenAI respondeu com erro ' + r.status + '.' };
  const j = await r.json().catch(() => null);
  const lista = j && Array.isArray(j.data) ? j.data : null;
  if (!lista) return { ok: false, erro: 'falha_openai', mensagem: 'Resposta inesperada da OpenAI.' };
  const modelos = lista
    .filter((m) => m && typeof m.id === 'string' && INCLUIR.test(m.id) && !EXCLUIR.test(m.id))
    .sort((a, b) => (b.created || 0) - (a.created || 0) || a.id.localeCompare(b.id))
    .map((m) => m.id);
  return { ok: true, modelos };
}

module.exports = { listarModelos };
