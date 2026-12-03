// Cliente mínimo do PostgREST com a service role. Só roda no servidor.
function cfg() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !key) throw new Error('Supabase não configurado no servidor');
  return { url, key };
}

async function rest(path, { method = 'POST', body, prefer } = {}) {
  const { url, key } = cfg();
  const headers = { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json' };
  if (prefer) headers.prefer = prefer;
  const r = await fetch(url + '/rest/v1/' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    throw new Error('Supabase ' + r.status + ': ' + t.slice(0, 300));
  }
  return r;
}

module.exports = { rest };
