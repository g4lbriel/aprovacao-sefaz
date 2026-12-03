const { tokenValido, lerJson, responder } = require('./_lib/auth');
const { rest } = require('./_lib/supabase');
const { cifrar, decifrar } = require('./_lib/segredo');

const PROVEDORES = { openai: require('./_lib/ia/openai') };
const MODELO = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/;

async function lerConfig() {
  const r = await rest('config_ia?id=eq.principal&select=provedor,token_cifrado,token_final,modelo_principal,modelo_fallback', { method: 'GET' });
  const l = await r.json();
  return l[0] || null;
}
async function gravar(campos) {
  await rest('config_ia?on_conflict=id', { body: [Object.assign({ id: 'principal', atualizado_em: new Date().toISOString() }, campos)], prefer: 'resolution=merge-duplicates,return=minimal' });
}
// O token nunca sai do servidor: a resposta só diz se existe e como termina.
function publico(c) {
  return { provedor: (c && c.provedor) || 'openai', configurado: !!(c && c.token_cifrado), final: c && c.token_final || null, modelo_principal: c && c.modelo_principal || null, modelo_fallback: c && c.modelo_fallback || null };
}
function tokenSalvo(c) {
  try { return decifrar(c.token_cifrado); } catch (e) { return null; }
}

// POST /api/ia  { acao: 'estado' | 'testar' | 'modelos' | 'salvar_modelos' | 'remover_token', ... }
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req) || {};
  const prov = PROVEDORES[b.provedor || 'openai'];
  if (!prov) return responder(res, 400, { ok: false, erro: 'provedor_invalido', mensagem: 'Provedor não suportado.' });
  try {
    const c = await lerConfig();

    if (b.acao === 'estado') return responder(res, 200, Object.assign({ ok: true }, publico(c)));

    // Testa um token novo (campo da tela) ou o salvo. Só salva se a OpenAI aceitar.
    if (b.acao === 'testar') {
      const novo = typeof b.token === 'string' ? b.token.replace(/\s+/g, '') : '';
      let token = novo;
      if (!token) token = c && c.token_cifrado ? tokenSalvo(c) : '';
      if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: c && c.token_cifrado ? 'Não consegui abrir o token salvo. Cadastre-o de novo.' : 'Cole o token da API para testar.' });
      if (!/^[\x21-\x7e]{20,400}$/.test(token)) return responder(res, 200, { ok: false, erro: 'token_invalido', mensagem: 'Esse texto não parece um token da OpenAI. Cole a chave inteira, sem espaços.' });
      const r = await prov.listarModelos(token);
      if (!r.ok) return responder(res, 200, r);
      if (novo) await gravar({ provedor: b.provedor || 'openai', token_cifrado: cifrar(token), token_final: token.slice(-4) });
      const atual = novo ? await lerConfig() : c;
      return responder(res, 200, Object.assign({ ok: true, modelos: r.modelos, salvou: !!novo }, publico(atual)));
    }

    if (b.acao === 'modelos') {
      const token = c && c.token_cifrado ? tokenSalvo(c) : '';
      if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Nenhum token salvo.' });
      const r = await prov.listarModelos(token);
      return responder(res, 200, r.ok ? Object.assign({ ok: true, modelos: r.modelos }, publico(c)) : r);
    }

    if (b.acao === 'salvar_modelos') {
      const p = String(b.modelo_principal || ''), f = String(b.modelo_fallback || '');
      if (!MODELO.test(p) || !MODELO.test(f)) return responder(res, 200, { ok: false, erro: 'modelo_invalido', mensagem: 'Escolha os dois modelos.' });
      if (p === f) return responder(res, 200, { ok: false, erro: 'modelos_iguais', mensagem: 'O modelo de reserva precisa ser diferente do principal.' });
      const token = c && c.token_cifrado ? tokenSalvo(c) : '';
      if (!token) return responder(res, 200, { ok: false, erro: 'sem_token', mensagem: 'Salve um token antes de escolher os modelos.' });
      const r = await prov.listarModelos(token);
      if (!r.ok) return responder(res, 200, r);
      if (!r.modelos.includes(p) || !r.modelos.includes(f)) return responder(res, 200, { ok: false, erro: 'modelo_invalido', mensagem: 'Um dos modelos não está mais disponível nesta conta. Atualize a lista.' });
      await gravar({ modelo_principal: p, modelo_fallback: f });
      return responder(res, 200, Object.assign({ ok: true }, publico(await lerConfig())));
    }

    if (b.acao === 'remover_token') {
      await gravar({ token_cifrado: null, token_final: null, modelo_principal: null, modelo_fallback: null });
      return responder(res, 200, Object.assign({ ok: true }, publico(await lerConfig())));
    }

    return responder(res, 400, { ok: false, erro: 'acao_invalida' });
  } catch (err) {
    // Nunca registrar corpo ou token: só o tipo do problema.
    console.error('ia falhou', err && err.message);
    return responder(res, 502, { ok: false, erro: 'falha_servidor', mensagem: 'Falha no servidor. Tente de novo.' });
  }
};
