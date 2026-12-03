const { tokenValido, lerJson, responder } = require('./_lib/auth');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EXT = { pdf: 'pdf', txt: 'txt', md: 'md' };

// POST /api/upload { id, tipo }  ->  { caminho, url }
// Devolve uma URL assinada de envio ao Storage. O arquivo vai direto do aparelho para o Supabase,
// sem passar pela função (que tem limite de corpo). O caminho é sempre "<id>/original.<ext>".
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { ok: false });
  if (!tokenValido(req)) return responder(res, 401, { ok: false, erro: 'nao_autorizado' });
  const b = lerJson(req);
  const id = b && typeof b.id === 'string' ? b.id.toLowerCase() : '';
  const ext = b && EXT[b.tipo];
  if (!UUID.test(id) || !ext) return responder(res, 400, { ok: false, erro: 'pedido_invalido' });

  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!base || !key) return responder(res, 500, { ok: false, erro: 'servidor_sem_config' });
  const caminho = id + '/original.' + ext;
  try {
    const r = await fetch(base + '/storage/v1/object/upload/sign/arquivos/' + caminho, {
      method: 'POST',
      headers: { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: '{}',
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.url) throw new Error('storage ' + r.status + ' ' + JSON.stringify(j).slice(0, 200));
    const url = j.url.startsWith('http') ? j.url : base + '/storage/v1' + j.url;
    responder(res, 200, { ok: true, caminho, url });
  } catch (err) {
    console.error('upload falhou', err && err.message);
    responder(res, 502, { ok: false, erro: 'falha_storage' });
  }
};
