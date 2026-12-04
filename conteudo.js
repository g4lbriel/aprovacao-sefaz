/* Catálogo (disciplinas, tópicos), arquivos enviados e texto extraído em trechos. Local primeiro. */
(function(){
'use strict';
var D={},T={},A={};            // id -> registro
var TAM_MAX=50*1024*1024,TEXTO_MAX=3000000,TRECHO=2500;
var TIPOS={pdf:1,txt:1,md:1};
// Grupo fixo para arquivos que o sistema ainda não soube classificar (criado só quando precisa, escondido enquanto vazio).
var SEM_D='00000000-0000-4000-8000-0000000005e1',SEM_T='00000000-0000-4000-8000-0000000005e2';
var pdfjs=null;
var SEMENTE=[
  ['76c0d034-8003-45da-82b7-14d6e4f193fc','Informática',46,20,[
   ['a6e6b33f-9439-4b5f-b49b-4635b2190919','Gestão de projetos',40,'Em andamento'],
   ['66b9e1b5-f8b8-47ad-808b-78545f065be4','Processos e BPMN',0,'Não iniciado'],
   ['51d78806-61c6-44a1-9710-292568b53077','Governança de TI',55,'Em revisão'],
   ['c64b438b-0cb9-4b7a-ae76-463e2414ef5c','Engenharia de software',70,'Em revisão'],
   ['2e7ab762-4231-4709-a0fb-60094beff5ee','Banco de dados',62,'Em revisão'],
   ['598b400e-212d-469f-b44d-73bc090722c0','Redes e segurança',48,'Em andamento'],
   ['a6fec585-b65d-4f35-aff6-2d4a73f60a92','Business Intelligence',20,'Em andamento']
  ]],
  ['bde7f5c0-c0aa-46e2-8ed5-1f3e510448f7','Gestão Organizacional',22,8,[
   ['2471e0a6-f3de-41e5-ae3d-5869e0a40e7f','Estrutura organizacional',35,'Em andamento'],
   ['908275d8-5cc4-4f41-9084-a7a4c574469f','Comportamento organizacional',20,'Em andamento'],
   ['2b7890cd-a28d-44e9-9aa8-5e51727acfba','Licitações',10,'Em andamento']
  ]],
  ['9d3c701d-9f18-4d84-acd7-efcddbe97b5c','Raciocínio Lógico-Matemático',31,7,[
   ['c469ce1c-f529-4732-b26e-3d2e3901c9b3','Lógica proposicional',50,'Em revisão'],
   ['b51e0f93-043c-41b9-803a-b7f6ef3cd64e','Conjuntos e porcentagem',30,'Em andamento'],
   ['cb0c933a-de5a-425e-abaa-3bc4a57f9f76','Contagem e probabilidade',12,'Em andamento']
  ]],
  ['4361565f-420e-4022-9da1-e87a84504f09','Conhecimentos gerais',19,35,[
   ['9d5f019f-703b-4b5d-a758-250a8cda859d','Língua Portuguesa',30,'Em andamento'],
   ['812cc6e2-5910-483e-a004-a0aebd1cffe1','Direito Tributário',15,'Em andamento'],
   ['04e5fd1d-28a3-4952-aca4-db7b0201d859','Contabilidade Geral',12,'Em andamento']
  ]]
];
// Atualizações do catálogo, por versão. Cada uma só ACRESCENTA o que falta (por UUID fixo) e nunca altera nem apaga o que o aparelho já tem.
// Disciplinas: [id, nome, questoes]. Tópicos: [id da disciplina, id do tópico, nome]. Para uma nova versão, acrescente outro objeto com outra flag.
var ID_INF='76c0d034-8003-45da-82b7-14d6e4f193fc',ID_GO='bde7f5c0-c0aa-46e2-8ed5-1f3e510448f7',ID_GER='4361565f-420e-4022-9da1-e87a84504f09';
var ATUALIZACOES=[
 {flag:'ementa_v2',disciplinas:[],topicos:[
  [ID_INF,'f5789880-71f7-4d01-a37a-fe951c974c97','Testes e qualidade de software'],
  [ID_INF,'c893b7a2-ae6c-41e1-9418-c74f38f1e57b','Programação, lógica e orientação a objetos'],
  [ID_INF,'e2365b3f-a593-40f9-9e8a-85432a4c22d1','Linguagens e web'],
  [ID_INF,'473dceb6-19ff-4910-b522-1b941458411d','Arquitetura de software'],
  [ID_INF,'2ca5db67-54dd-475a-a8cd-93aa13625c23','Sistemas operacionais, virtualização e nuvem'],
  [ID_INF,'bfe5eadd-c3c9-496a-aeab-f9b10cd1b4f5','Arquitetura de computadores'],
  [ID_GO,'edc40fdf-582e-4eaf-b491-3ab9c41f6e7f','Planejamento e estratégia'],
  [ID_GO,'83ea2daf-2979-4566-8752-debaa28c8020','Governança corporativa e riscos'],
  [ID_GO,'ad0a9e8a-9811-4ab8-9334-582595d56a8d','Tomada de decisão'],
  [ID_GO,'2e0a4a9e-127a-44cb-a489-6e6ab70672a1','Gestão de pessoas'],
  [ID_GO,'0353ab17-0c73-4cdf-9b62-9c2fe714a15f','Gestão da qualidade'],
  [ID_GO,'b3a85672-af37-4600-b2f1-e0deb6378339','Gestão de processos de trabalho'],
  [ID_GER,'640e27ee-efc2-4405-ab03-8a5d5c0de446','Direito Constitucional'],
  [ID_GER,'f8fbf595-0f9a-4301-ae16-cc207e2633e5','Direito Administrativo'],
  [ID_GER,'baf9d290-e606-43a4-92f9-cd9575da029f','Estatística'],
  [ID_GER,'afe7775b-7fa7-49f0-a07b-0012f1d3670f','Noções de Igualdade Racial e de Gênero']
 ]}
];

var col=function(n){return DB.col(n)};
function agora(){return new Date().toISOString()}
function ext(nome){var m=/\.([a-z0-9]+)$/i.exec(nome||'');return m&&TIPOS[m[1].toLowerCase()]?m[1].toLowerCase():null}
function ativos(m){return Object.keys(m).map(function(k){return m[k]}).filter(function(x){return !x.removido})}

/* ---- Eventos ---- */
function pDisc(d,rem){return {id:d.id,nome:d.nome,questoes:d.questoes,ordem:d.ordem,progresso:d.progresso,removido:!!rem}}
function pTop(t,rem){return {id:t.id,disciplina_id:t.disciplina_id,nome:t.nome,ordem:t.ordem,progresso:t.progresso,situacao:t.situacao,removido:!!rem}}
function pArq(a,rem){return {id:a.id,topico_id:a.topico_id,nome:a.nome,tipo:a.tipo,tamanho:a.tamanho,paginas:a.paginas,total_trechos:a.total_trechos,sem_texto:!!a.sem_texto,removido:!!rem}}
function enviarEventos(l){return DB.enfileirarLote(l).then(function(){if(window.SYNC)SYNC.acordar()})}

/* ---- Início e semente ---- */
function iniciar(){
 return Promise.all([col('disciplinas').todos(),col('topicos').todos(),col('arquivos').todos(),DB.get('catalogo_semeado')]).then(function(r){
  r[0].forEach(function(x){D[x.id]=x});r[1].forEach(function(x){T[x.id]=x});r[2].forEach(function(x){A[x.id]=x});
  if(r[0].length||r[3])return;
  var ds=[],ts=[],ev=[];
  SEMENTE.forEach(function(s,i){
   var d={id:s[0],nome:s[1],progresso:s[2],questoes:s[3],ordem:i};ds.push(d);ev.push(['disciplina_salva',pDisc(d)]);
   s[4].forEach(function(t,j){var o={id:t[0],disciplina_id:d.id,nome:t[1],progresso:t[2],situacao:t[3],ordem:j};ts.push(o);ev.push(['topico_salvo',pTop(o)])});
  });
  ds.forEach(function(x){D[x.id]=x});ts.forEach(function(x){T[x.id]=x});
  return col('disciplinas').putVarios(ds).then(function(){return col('topicos').putVarios(ts)}).then(function(){return DB.set('catalogo_semeado',true)}).then(function(){return enviarEventos(ev)});
 }).then(function(){return atualizarCatalogo()}).catch(function(){});
}

/* ---- Atualização do catálogo ----
   O catálogo é semeado uma vez por aparelho. Para os aparelhos que já têm catálogo receberem disciplinas e tópicos novos,
   cada atualização (ATUALIZACOES) roda uma só vez (flag no kv), acrescenta só o que falta por UUID e emite os mesmos eventos do cadastro normal.
   Nunca duplica, nunca altera nem apaga: o que já existe (mesmo removido, renomeado ou com arquivos) fica como está, e tópico novo
   de disciplina que o usuário removeu não é recriado. Pode rodar de novo sem efeito. */
function aplicarAtualizacao(u){
 var ds=[],ts=[],ev=[],ord={};
 function ordemDe(m,filtro){return Object.keys(m).map(function(k){return m[k]}).filter(filtro).reduce(function(a,x){return Math.max(a,x.ordem||0)},-1)}
 var proxD=ordemDe(D,function(d){return d.id!==SEM_D})+1;
 (u.disciplinas||[]).forEach(function(s){
  if(D[s[0]])return;
  var d={id:s[0],nome:s[1],progresso:0,questoes:s[2]>0?s[2]:null,ordem:proxD++};
  D[d.id]=d;ds.push(d);ev.push(['disciplina_salva',pDisc(d)]);
 });
 (u.topicos||[]).forEach(function(s){
  var did=s[0],id=s[1];
  if(T[id]||!D[did]||D[did].removido)return;
  if(ord[did]===undefined)ord[did]=ordemDe(T,function(t){return t.disciplina_id===did})+1;
  var t={id:id,disciplina_id:did,nome:s[2],progresso:0,situacao:'Não iniciado',ordem:ord[did]++};
  T[t.id]=t;ts.push(t);ev.push(['topico_salvo',pTop(t)]);
 });
 return Promise.resolve(ds.length?col('disciplinas').putVarios(ds):0).then(function(){return ts.length?col('topicos').putVarios(ts):0}).then(function(){return ev.length?enviarEventos(ev):0}).then(function(){return DB.set(u.flag,true)}).then(function(){return ev.length});
}
function atualizarCatalogo(lista){
 return (lista||ATUALIZACOES).reduce(function(p,u){
  return p.then(function(n){return DB.get(u.flag).then(function(feita){return feita?n:aplicarAtualizacao(u).then(function(k){return n+k})})});
 },Promise.resolve(0));
}

/* ---- Consulta ---- */
function porOrdem(a,b){return (a.ordem||0)-(b.ordem||0)||String(a.nome).localeCompare(String(b.nome),'pt-BR')}
function topicosDe(did){return ativos(T).filter(function(t){return t.disciplina_id===did}).sort(porOrdem)}
function arquivosDe(tid){return ativos(A).filter(function(a){return a.topico_id===tid}).sort(function(a,b){return String(a.criado).localeCompare(String(b.criado))})}
function discs(){
 return ativos(D).filter(function(d){return d.id!==SEM_D||arquivosDe(SEM_T).length}).sort(porOrdem).map(function(d){
  var ts=topicosDe(d.id);
  return {id:d.id,n:d.nome,p:d.progresso,questoes:d.questoes,q:d.questoes?d.questoes+' questões':'sem número de questões',t:ts.map(function(t){return [t.nome,t.progresso,t.situacao,t.id]})};
 });
}
function resumoDisc(did){
 var ts=topicosDe(did),ids={};ts.forEach(function(t){ids[t.id]=1});
 var as=ativos(A).filter(function(a){return ids[a.topico_id]});
 return {arquivos:as.length,trechos:as.reduce(function(s,a){return s+(a.total_trechos||0)},0)};
}
function topico(id){return T[id]&&!T[id].removido?T[id]:null}
function disciplina(id){return D[id]&&!D[id].removido?D[id]:null}
function trechosDe(aid){return col('trechos').porIndice('arquivo_id',aid).then(function(l){return l.sort(function(a,b){return a.n-b.n})})}

/* ---- Cadastro ---- */
function limpaNome(s){return String(s||'').replace(/\s+/g,' ').trim().slice(0,200)}
function addDisciplina(nome,questoes){
 nome=limpaNome(nome);if(!nome)return Promise.reject(new Error('Informe o nome da disciplina.'));
 if(ativos(D).some(function(d){return d.nome.toLowerCase()===nome.toLowerCase()}))return Promise.reject(new Error('Já existe uma disciplina com esse nome.'));
 var q=parseInt(questoes,10),d={id:DB.uuid(),nome:nome,questoes:q>0?q:null,progresso:0,ordem:ativos(D).length};
 D[d.id]=d;return col('disciplinas').put(d).then(function(){return enviarEventos([['disciplina_salva',pDisc(d)]])}).then(function(){return d});
}
function addTopico(did,nome){
 nome=limpaNome(nome);if(!nome)return Promise.reject(new Error('Informe o nome do tópico.'));
 if(!disciplina(did))return Promise.reject(new Error('Disciplina não encontrada.'));
 if(topicosDe(did).some(function(t){return t.nome.toLowerCase()===nome.toLowerCase()}))return Promise.reject(new Error('Já existe um tópico com esse nome nesta disciplina.'));
 var t={id:DB.uuid(),disciplina_id:did,nome:nome,progresso:0,situacao:'Não iniciado',ordem:topicosDe(did).length};
 T[t.id]=t;return col('topicos').put(t).then(function(){return enviarEventos([['topico_salvo',pTop(t)]])}).then(function(){return t});
}
// Remoção lógica: o servidor guarda removido_em e o aparelho apaga o conteúdo local.
function removerArquivo(id){
 var a=A[id];if(!a)return Promise.resolve();
 a.removido=true;
 return col('arquivos').put(a).then(function(){return col('blobs').del(id)}).then(function(){return trechosDe(id)}).then(function(l){
  return Promise.all(l.map(function(t){return col('trechos').del(t.id)}));
 }).then(function(){return enviarEventos([['arquivo_salvo',pArq(a,true)]])});
}
function removerTopico(id){
 var t=T[id];if(!t)return Promise.resolve();
 var fs=arquivosDe(id);t.removido=true;
 return Promise.all(fs.map(function(a){return removerArquivo(a.id)})).then(function(){return col('topicos').put(t)}).then(function(){return enviarEventos([['topico_salvo',pTop(t,true)]])});
}
function removerDisciplina(id){
 var d=D[id];if(!d)return Promise.resolve();
 var ts=topicosDe(id);d.removido=true;
 return ts.reduce(function(p,t){return p.then(function(){return removerTopico(t.id)})},Promise.resolve()).then(function(){return col('disciplinas').put(d)}).then(function(){return enviarEventos([['disciplina_salva',pDisc(d,true)]])});
}


/* ---- Grupo "Sem tópico" e movimentação de arquivos ---- */
function semTopico(){
 var d=D[SEM_D],t=T[SEM_T],ev=[],ps=[];
 if(!d||d.removido){d=D[SEM_D]=Object.assign(d||{id:SEM_D,nome:'Arquivos sem tópico',progresso:0,questoes:null,ordem:9999},{removido:false});ps.push(col('disciplinas').put(d));ev.push(['disciplina_salva',pDisc(d)])}
 if(!t||t.removido){t=T[SEM_T]=Object.assign(t||{id:SEM_T,disciplina_id:SEM_D,nome:'Sem tópico',progresso:0,situacao:'Não iniciado',ordem:0},{removido:false});ps.push(col('topicos').put(t));ev.push(['topico_salvo',pTop(t)])}
 return Promise.all(ps).then(function(){return ev.length?enviarEventos(ev):0}).then(function(){return t});
}
function jaEnviado(nome,tam){return ativos(A).filter(function(a){return a.nome===nome&&a.tamanho===tam})[0]||null}
function arquivo(id){return A[id]&&!A[id].removido?A[id]:null}
// Campos só locais (estado da classificação automática); não vão para o servidor.
function atualizarArquivo(id,campos){var a=A[id];if(!a)return Promise.resolve(null);Object.keys(campos).forEach(function(k){a[k]=campos[k]});return col('arquivos').put(a).then(function(){return a})}
function moverArquivo(id,tid,como){
 var a=arquivo(id);if(!a||!topico(tid))return Promise.resolve(false);
 a.topico_id=tid;a.classif=como||'manual';
 return col('arquivos').put(a).then(function(){return enviarEventos([['arquivo_salvo',pArq(a)]])}).then(function(){return true});
}

/* ---- Extração de texto ---- */
function dividir(texto,max){
 var out=[],cur='';
 function push(){if(cur.trim())out.push(cur.trim());cur=''}
 function corta(p){
  if(p.length<=max)return [p];
  var r=[],s=p;
  while(s.length>max){
   var i=s.lastIndexOf('. ',max);if(i<max*0.5)i=s.lastIndexOf(' ',max);if(i<max*0.3)i=max;
   r.push(s.slice(0,i+1).trim());s=s.slice(i+1);
  }
  if(s.trim())r.push(s.trim());return r;
 }
 texto.split(/\n{2,}/).forEach(function(par){
  par=par.replace(/[ \t]+/g,' ').trim();if(!par)return;
  corta(par).forEach(function(p){if(cur&&cur.length+p.length+2>max)push();cur+=(cur?'\n\n':'')+p});
 });
 push();return out;
}
function decodificar(buf){
 try{return new TextDecoder('utf-8',{fatal:true}).decode(buf).replace(/^﻿/,'')}
 catch(e){return new TextDecoder('windows-1252').decode(buf)}
}
function lerTexto(file){
 return file.arrayBuffer().then(function(b){
  var t=decodificar(b).replace(/\r\n?/g,'\n');
  var ts=dividir(t,TRECHO).map(function(x,i){return {n:i,pagina:null,texto:x}});
  return {paginas:null,trechos:ts};
 });
}
function carregarPdfjs(){
 if(pdfjs)return Promise.resolve(pdfjs);
 return import('/vendor/pdf.min.mjs').then(function(m){m.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';pdfjs=m;return m});
}
function textoDaPagina(items){
 var s='';
 items.forEach(function(it){if(typeof it.str!=='string')return;s+=it.str+(it.hasEOL?'\n':(it.str&&!/\s$/.test(it.str)?' ':''))});
 return s.replace(/-\n(?=[a-zà-ú])/g,'').replace(/[ \t]+\n/g,'\n').replace(/\n(?!\n)/g,' ').replace(/ {2,}/g,' ').trim();
}
function lerPdf(file,cb){
 return Promise.all([carregarPdfjs(),file.arrayBuffer()]).then(function(r){
  // isEvalSupported desligado: não executa código vindo do PDF.
  return r[0].getDocument({data:new Uint8Array(r[1]),isEvalSupported:false}).promise;
 }).then(function(doc){
  var n=doc.numPages,ts=[],total=0;
  function pag(i){
   if(i>n)return {paginas:n,trechos:ts};
   if(cb)cb('Lendo a página '+i+' de '+n);
   return doc.getPage(i).then(function(p){return p.getTextContent()}).then(function(tc){
    var t=textoDaPagina(tc.items);total+=t.length;
    if(total>TEXTO_MAX)throw new Error('O arquivo tem texto demais (limite de 3 milhões de caracteres).');
    dividir(t,TRECHO).forEach(function(x){ts.push({n:ts.length,pagina:i,texto:x})});
    return pag(i+1);
   });
  }
  return pag(1).then(function(res){doc.destroy();return res});
 });
}

function hashTexto(trechos){
 var t=trechos.map(function(x){return x.texto}).join('\n');
 if(!t)return Promise.resolve(null);
 if(window.crypto&&crypto.subtle&&window.TextEncoder){
  return crypto.subtle.digest('SHA-1',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')},function(){return simples(t)});
 }
 return Promise.resolve(simples(t));
}
function simples(t){var h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return 's'+(h>>>0).toString(16)+':'+t.length}

/* ---- Importação ---- */
function importar(file,tid,cb,opts){
 opts=opts||{};
 var tipo=ext(file.name);
 if(!tipo)return Promise.reject(new Error(file.name+': formato não aceito. Use PDF, TXT ou MD.'));
 if(!topico(tid))return Promise.reject(new Error('Escolha um tópico.'));
 if(file.size>TAM_MAX)return Promise.reject(new Error(file.name+': maior que 50 MB.'));
 if(file.size===0)return Promise.reject(new Error(file.name+': arquivo vazio.'));
 if(arquivosDe(tid).some(function(a){return a.nome===file.name&&a.tamanho===file.size}))return Promise.reject(new Error(file.name+': já enviado neste tópico.'));
 var a={id:DB.uuid(),topico_id:tid,nome:file.name.slice(0,300),tipo:tipo,tamanho:file.size,paginas:null,total_trechos:0,sem_texto:false,status:'extraindo',enviado:false,criado:agora()};
 A[a.id]=a;
 function desfaz(){delete A[a.id];return col('blobs').del(a.id)}
 return col('blobs').put({id:a.id,blob:file}).then(function(){return tipo==='pdf'?lerPdf(file,cb):lerTexto(file)}).then(function(res){
  return hashTexto(res.trechos).then(function(h){
  var dup=h&&ativos(A).filter(function(x){return x.id!==a.id&&x.hash===h})[0];
  if(dup)throw new Error('já enviado, mesmo conteúdo de "'+dup.nome+'"');
  a.hash=h;if(opts.classif)a.classif=opts.classif;
  a.paginas=res.paginas;a.total_trechos=res.trechos.length;a.sem_texto=!res.trechos.length;a.status=a.sem_texto?'sem_texto':'ok';
  var regs=res.trechos.map(function(t){return {id:a.id+':'+t.n,arquivo_id:a.id,n:t.n,pagina:t.pagina,texto:t.texto}});
  var ev=[['arquivo_salvo',pArq(a)]].concat(res.trechos.map(function(t){return ['arquivo_trecho',{arquivo_id:a.id,n:t.n,pagina:t.pagina,texto:t.texto}]}));
  return col('trechos').putVarios(regs).then(function(){return col('arquivos').put(a)}).then(function(){return enviarEventos(ev)}).then(function(){if(window.AUTO&&AUTO.arquivoPronto&&!opts.classif)AUTO.arquivoPronto(a);return a});
  });
 }).catch(function(e){
  var msg=e&&e.name==='PasswordException'?'protegido por senha':(e&&e.name==='InvalidPDFException'?'PDF inválido ou corrompido':(e&&e.message)||'falha na leitura');
  return desfaz().then(function(){throw new Error(file.name+': '+msg+'.')});
 });
}

/* ---- Envio do original ao Storage ---- */
var enviando=false;
function enviarPendentes(){
 if(enviando||!navigator.onLine)return Promise.resolve(0);
 var tk='';try{tk=localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){}
 if(!tk)return Promise.resolve(0);
 var fila=ativos(A).filter(function(a){return !a.enviado&&a.status!=='extraindo'});
 if(!fila.length)return Promise.resolve(0);
 enviando=true;var feitos=0;
 function um(i){
  if(i>=fila.length)return;
  var a=fila[i];
  return col('blobs').get(a.id).then(function(b){
   if(!b){a.enviado=true;return col('arquivos').put(a)}
   return fetch('/api/upload',{method:'POST',headers:{'content-type':'application/json','x-token':tk},body:JSON.stringify({id:a.id,tipo:a.tipo})}).then(function(r){
    if(!r.ok)throw new Error('upload '+r.status);return r.json();
   }).then(function(j){
    var fd=new FormData();fd.append('cacheControl','3600');fd.append('',b.blob);
    return fetch(j.url,{method:'PUT',body:fd,headers:{'x-upsert':'true'}}).then(function(r){
     if(!r.ok)throw new Error('storage '+r.status);
     a.enviado=true;a.caminho=j.caminho;feitos++;
     return col('arquivos').put(a).then(function(){return col('blobs').del(a.id)}).then(function(){return DB.enfileirar('arquivo_enviado',{id:a.id,caminho:j.caminho})});
    });
   });
  }).then(function(){return um(i+1)});
 }
 return Promise.resolve(um(0)).then(function(){enviando=false;if(feitos&&window.SYNC)SYNC.acordar();return feitos},function(e){enviando=false;throw e});
}
function pendentesEnvio(){return ativos(A).filter(function(a){return !a.enviado&&a.status!=='extraindo'}).length}

window.CONT={iniciar:iniciar,discs:discs,disciplina:disciplina,topico:topico,topicosDe:topicosDe,arquivosDe:arquivosDe,resumoDisc:resumoDisc,trechosDe:trechosDe,
 addDisciplina:addDisciplina,addTopico:addTopico,removerArquivo:removerArquivo,removerTopico:removerTopico,removerDisciplina:removerDisciplina,
 importar:importar,semTopico:semTopico,moverArquivo:moverArquivo,atualizarArquivo:atualizarArquivo,arquivo:arquivo,jaEnviado:jaEnviado,atualizarCatalogo:atualizarCatalogo,SEM_TOPICO:SEM_T,SEM_DISC:SEM_D,enviarPendentes:enviarPendentes,pendentesEnvio:pendentesEnvio,dividir:dividir,ext:ext};
})();
