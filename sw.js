const V='aprovacao-v28';
const SHELL=['/','/index.html','/base.css','/theme.css','/gate.css','/gate.js','/vendor/ts-fsrs.umd.js','/vendor/fflate.umd.js','/db.js','/voz.js','/voz-ia.js','/via.css','/sync.js','/srs.js','/conteudo.js','/importar.js','/prioridade.js','/prioridade.json','/redacao-plano.js','/pontos.js','/agenda.js','/aula.js','/aula.css','/prioridade-aliases.json','/agenda.css','/calculo.js','/questoes.js','/leitura.js','/auto.js','/limpeza.js','/sincronia.js','/historico.js','/historico.css','/vendor/pdf.min.mjs','/vendor/pdf.worker.min.mjs','/app.js','/manifest.webmanifest','/icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.url.includes('/api/'))return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/index.html'))));
});
