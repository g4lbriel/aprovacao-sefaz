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

// Uma conversa que devolve JSON. `recuperavel` diz se vale tentar o modelo de reserva.
async function gerarJson(token, modelo, sistema, usuario, limiteMs) {
  let r;
  try {
    r = await fetch(BASE + '/chat/completions', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify({ model: modelo, messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }], response_format: { type: 'json_object' } }),
      signal: AbortSignal.timeout(limiteMs || 40000),
    });
  } catch (e) {
    return { ok: false, recuperavel: true, erro: 'sem_resposta', mensagem: 'A OpenAI não respondeu a tempo.' };
  }
  if (r.status === 401) return { ok: false, recuperavel: false, erro: 'token_recusado', mensagem: 'A OpenAI recusou o token. Cadastre-o de novo em Ajustes.' };
  if (!r.ok) return { ok: false, recuperavel: true, erro: 'falha_openai', mensagem: 'A OpenAI respondeu com erro ' + r.status + '.' };
  const j = await r.json().catch(() => null);
  const txt = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  let dados = null;
  try { dados = JSON.parse(txt); } catch (e) { /* cai abaixo */ }
  if (!dados || typeof dados !== 'object') return { ok: false, recuperavel: true, erro: 'resposta_invalida', mensagem: 'A resposta do modelo veio em formato inesperado.' };
  return { ok: true, dados };
}

// Transcrição de áudio (multipart para /audio/transcriptions). Nunca registra o texto.
async function transcrever(token, modelo, buffer, mime, ext, idioma, limiteMs) {
  const fd = new FormData();
  fd.append('file', new Blob([buffer], { type: mime }), 'audio.' + ext);
  fd.append('model', modelo);
  fd.append('language', idioma || 'pt');
  fd.append('response_format', 'json');
  let r;
  try {
    r = await fetch(BASE + '/audio/transcriptions', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token },
      body: fd,
      signal: AbortSignal.timeout(limiteMs || 40000),
    });
  } catch (e) {
    return { ok: false, recuperavel: true, erro: 'sem_resposta', mensagem: 'A OpenAI não respondeu a tempo.' };
  }
  if (r.status === 401) return { ok: false, recuperavel: false, erro: 'token_recusado', mensagem: 'A OpenAI recusou o token. Cadastre-o de novo em Ajustes.' };
  if (!r.ok) return { ok: false, recuperavel: true, erro: 'falha_openai', mensagem: 'A OpenAI respondeu com erro ' + r.status + '.' };
  const j = await r.json().catch(() => null);
  if (!j || typeof j.text !== 'string') return { ok: false, recuperavel: true, erro: 'resposta_invalida', mensagem: 'A resposta da transcrição veio em formato inesperado.' };
  return { ok: true, texto: j.text.trim() };
}

module.exports = { listarModelos, gerarJson, transcrever };
