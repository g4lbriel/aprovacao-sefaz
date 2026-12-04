// Limpeza total do servidor. ÚNICO lugar com a lista das tabelas de conteúdo que uma limpeza apaga.
// Acrescente aqui toda tabela nova de conteúdo (nome, coluna que nunca é nula, usada como filtro do DELETE).
// NUNCA coloque config_ia (token cifrado e modelos) nem epocas nesta lista: assertSegura() recusa.
const { rest } = require('./supabase');

const TABELAS = [
  ['eventos', 'id'], ['estado', 'chave'], ['cards', 'id'], ['disciplinas', 'id'], ['topicos', 'id'],
  ['arquivos', 'id'], ['trechos', 'arquivo_id'], ['missoes', 'id'], ['respostas', 'id'], ['erros', 'id'],
  ['redacoes', 'id'], ['redacao_versoes', 'id'], ['cartoes_sugeridos', 'id'], ['dias', 'dia'],
  ['materiais', 'id'], ['respostas_faladas', 'id'], ['duvidas', 'id'], ['questoes', 'id'],
];
const PROTEGIDAS = ['config_ia', 'epocas'];
const BUCKET = 'arquivos';
// Épocas conhecidas. Só elas apagam; qualquer outro nome é recusado.
const EPOCAS = ['zero_1', 'zero_2'];
const STALE_MS = 10 * 60 * 1000;

function assertSegura() {
  for (const [t] of TABELAS) if (PROTEGIDAS.includes(t)) throw new Error('tabela protegida na lista de limpeza: ' + t);
}

// Tabela que não existe (ainda) não é erro: o PostgREST responde 404 (PGRST205) ou 42P01.
function ausente(err) {
  const m = String((err && err.message) || '');
  return /Supabase 404/.test(m) || /PGRST205|PGRST200|42P01/.test(m);
}

async function apagarTabela(nome, chave) {
  if (PROTEGIDAS.includes(nome)) throw new Error('tabela protegida: ' + nome);
  try {
    await rest(nome + '?' + chave + '=not.is.null', { method: 'DELETE', prefer: 'return=minimal' });
    return true;
  } catch (e) {
    if (ausente(e)) return false;
    throw e;
  }
}

function cfg() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !key) throw new Error('Supabase não configurado no servidor');
  return { url, key };
}
async function storage(caminho, corpo, metodo) {
  const { url, key } = cfg();
  const r = await fetch(url + '/storage/v1/' + caminho, {
    method: metodo || 'POST',
    headers: { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  const t = await r.text().catch(() => '');
  let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
  return { status: r.status, ok: r.ok, json: j, texto: t };
}

// Lista todos os arquivos do bucket (um nível de pasta por arquivo: <id>/original.<ext>), com recursão por segurança.
async function listar(prefixo, profundidade) {
  const out = [];
  for (let off = 0; ; off += 1000) {
    const r = await storage('object/list/' + BUCKET, { prefix: prefixo, limit: 1000, offset: off, sortBy: { column: 'name', order: 'asc' } });
    if (r.status === 404 || (r.status === 400 && /not found/i.test(r.texto))) return out;   // bucket inexistente
    if (!r.ok || !Array.isArray(r.json)) throw new Error('storage list ' + r.status);
    for (const it of r.json) {
      const caminho = prefixo ? prefixo + '/' + it.name : it.name;
      if (it.id) out.push(caminho);
      else if (profundidade < 4) out.push(...(await listar(caminho, profundidade + 1)));
    }
    if (r.json.length < 1000) break;
  }
  return out;
}
async function apagarBucket() {
  const caminhos = await listar('', 0);
  for (let i = 0; i < caminhos.length; i += 100) {
    const lote = caminhos.slice(i, i + 100);
    const r = await storage('object/' + BUCKET, { prefixes: lote }, 'DELETE');
    if (!r.ok) throw new Error('storage delete ' + r.status);
  }
  return caminhos.length;
}

// Apaga todo o conteúdo: tabelas da lista e objetos do bucket. Devolve o que foi feito.
async function apagarTudo() {
  assertSegura();
  const tabelas = [], ausentes = [];
  for (const [nome, chave] of TABELAS) (await apagarTabela(nome, chave) ? tabelas : ausentes).push(nome);
  const arquivos = await apagarBucket();
  return { tabelas, ausentes, arquivos };
}

// Estado da época no servidor (null se ninguém começou).
async function lerEpoca(id) {
  const r = await rest('epocas?id=eq.' + encodeURIComponent(id) + '&select=id,dispositivo,iniciada_em,concluida_em', { method: 'GET' });
  const l = await r.json();
  return Array.isArray(l) && l[0] ? l[0] : null;
}
async function reservarEpoca(id, dispositivo) {
  try {
    await rest('epocas', { body: { id, dispositivo }, prefer: 'return=minimal' });   // INSERT simples: a chave primária garante um só vencedor
    return true;
  } catch (e) {
    if (/Supabase 409|23505/.test(String(e.message))) return false;
    throw e;
  }
}
async function concluirEpoca(id) {
  await rest('epocas?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: { concluida_em: new Date().toISOString() }, prefer: 'return=minimal' });
}

module.exports = { TABELAS, PROTEGIDAS, EPOCAS, STALE_MS, apagarTudo, apagarTabela, apagarBucket, lerEpoca, reservarEpoca, concluirEpoca, assertSegura };
