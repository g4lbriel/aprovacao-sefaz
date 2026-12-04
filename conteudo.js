/* Catálogo (disciplinas, tópicos), arquivos enviados e texto extraído em trechos. Local primeiro. */
(function(){
'use strict';
var D={},T={},A={};            // id -> registro
var TAM_MAX=50*1024*1024,TEXTO_MAX=3000000,TRECHO=2500;
var TIPOS={pdf:1,txt:1,md:1};
// Grupo fixo para arquivos que o sistema ainda não soube classificar (criado só quando precisa, escondido enquanto vazio).
var SEM_D='00000000-0000-4000-8000-0000000005e1',SEM_T='00000000-0000-4000-8000-0000000005e2';
var pdfjs=null;
// O catálogo de um aparelho limpo começa vazio: disciplinas e tópicos nascem da importação (zip ou pastas) ou do cadastro manual.
// Atualizações do catálogo, por versão: infraestrutura vazia, pronta para uso futuro. Cada uma só ACRESCENTA o que falta (por UUID fixo)
// e nunca altera nem apaga o que o aparelho já tem. Disciplinas: [id, nome, questoes]. Tópicos: [id da disciplina, id do tópico, nome].
// Para uma versão nova, acrescente {flag:'ementa_v3',disciplinas:[...],topicos:[...]}.
var ATUALIZACOES=[];

var col=function(n){return DB.col(n)};
function agora(){return new Date().toISOString()}
function ext(nome){var m=/\.([a-z0-9]+)$/i.exec(nome||'');return m&&TIPOS[m[1].toLowerCase()]?m[1].toLowerCase():null}
function ativos(m){return Object.keys(m).map(function(k){return m[k]}).filter(function(x){return !x.removido})}

/* ---- Eventos ---- */
function pDisc(d,rem){return {id:d.id,nome:d.nome,questoes:d.questoes,ordem:d.ordem,progresso:d.progresso,removido:!!rem}}
function pTop(t,rem){return {id:t.id,disciplina_id:t.disciplina_id,nome:t.nome,ordem:t.ordem,progresso:t.progresso,situacao:t.situacao,removido:!!rem}}
function pArq(a,rem){return {id:a.id,topico_id:a.topico_id,nome:a.nome,tipo:a.tipo,tamanho:a.tamanho,paginas:a.paginas,total_trechos:a.total_trechos,sem_texto:!!a.sem_texto,lido:!!a.lido,removido:!!rem}}
function enviarEventos(l){return DB.enfileirarLote(l).then(function(){if(window.SYNC)SYNC.acordar()})}

/* ---- Início ---- */
function iniciar(){
 return Promise.all([col('disciplinas').todos(),col('topicos').todos(),col('arquivos').todos()]).then(function(r){
  r[0].forEach(function(x){D[x.id]=x});r[1].forEach(function(x){T[x.id]=x});r[2].forEach(function(x){A[x.id]=x});
 }).then(function(){return atualizarCatalogo()}).catch(function(){});
}

/* ---- Atualização do catálogo ----
   Para os aparelhos receberem disciplinas e tópicos novos de uma versão do app,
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
function proxOrdem(l){return l.reduce(function(a,x){return Math.max(a,(x.ordem||0)+1)},0)}
var UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()}
function idOu(id){return typeof id==='string'&&UUID_RE.test(id)?id.toLowerCase():DB.uuid()}
function acharDisciplina(nome){var n=norm(nome);return ativos(D).filter(function(d){return d.id!==SEM_D&&norm(d.nome)===n})[0]||null}
function acharTopico(did,nome){var n=norm(nome);return topicosDe(did).filter(function(t){return norm(t.nome)===n})[0]||null}
// id e ordem são opcionais (a importação por zip usa a ordem das pastas; os testes usam ids fixos).
function addDisciplina(nome,questoes,id,ordem){
 nome=limpaNome(nome);if(!nome)return Promise.reject(new Error('Informe o nome da disciplina.'));
 if(acharDisciplina(nome))return Promise.reject(new Error('Já existe uma disciplina com esse nome.'));
 var q=parseInt(questoes,10),d={id:idOu(id),nome:nome,questoes:q>0?q:null,progresso:0,ordem:(typeof ordem==='number'&&ordem>=0)?ordem:proxOrdem(ativos(D).filter(function(x){return x.id!==SEM_D}))};
 D[d.id]=d;return col('disciplinas').put(d).then(function(){return enviarEventos([['disciplina_salva',pDisc(d)]])}).then(function(){return d});
}
function addTopico(did,nome,id,ordem){
 nome=limpaNome(nome);if(!nome)return Promise.reject(new Error('Informe o nome do tópico.'));
 if(!disciplina(did))return Promise.reject(new Error('Disciplina não encontrada.'));
 if(acharTopico(did,nome))return Promise.reject(new Error('Já existe um tópico com esse nome nesta disciplina.'));
 var t={id:idOu(id),disciplina_id:did,nome:nome,progresso:0,situacao:'Não iniciado',ordem:(typeof ordem==='number'&&ordem>=0)?ordem:proxOrdem(topicosDe(did))};
 T[t.id]=t;return col('topicos').put(t).then(function(){return enviarEventos([['topico_salvo',pTop(t)]])}).then(function(){return t});
}
// Reaproveita por nome sem acento nem caixa (carregar um segundo zip complementar não duplica).
function garantirDisciplina(nome,ordem){var d=acharDisciplina(nome);return d?Promise.resolve({d:d,novo:false}):addDisciplina(nome,null,null,ordem).then(function(x){return {d:x,novo:true}})}
function garantirTopico(did,nome,ordem){var t=acharTopico(did,nome);return t?Promise.resolve({t:t,novo:false}):addTopico(did,nome,null,ordem).then(function(x){return {t:x,novo:true}})}
function renomearDisciplina(id,nome){
 var d=disciplina(id);nome=limpaNome(nome);if(!d)return Promise.reject(new Error('Disciplina não encontrada.'));if(!nome)return Promise.reject(new Error('Informe o nome da disciplina.'));
 var o=acharDisciplina(nome);if(o&&o.id!==id)return Promise.reject(new Error('Já existe uma disciplina com esse nome.'));
 d.nome=nome;return col('disciplinas').put(d).then(function(){return enviarEventos([['disciplina_salva',pDisc(d)]])}).then(function(){return d});
}
function renomearTopico(id,nome){
 var t=topico(id);nome=limpaNome(nome);if(!t)return Promise.reject(new Error('Tópico não encontrado.'));if(!nome)return Promise.reject(new Error('Informe o nome do tópico.'));
 var o=acharTopico(t.disciplina_id,nome);if(o&&o.id!==id)return Promise.reject(new Error('Já existe um tópico com esse nome nesta disciplina.'));
 t.nome=nome;return col('topicos').put(t).then(function(){return enviarEventos([['topico_salvo',pTop(t)]])}).then(function(){return t});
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
function todosArquivos(){return ativos(A)}
function jaEnviado(nome,tam){return ativos(A).filter(function(a){return a.nome===nome&&a.tamanho===tam})[0]||null}
function arquivo(id){return A[id]&&!A[id].removido?A[id]:null}
// Campos só locais (estado da classificação automática); não vão para o servidor.
function atualizarArquivo(id,campos){var a=A[id];if(!a)return Promise.resolve(null);Object.keys(campos).forEach(function(k){a[k]=campos[k]});return col('arquivos').put(a).then(function(){return a})}
// Leitura pela IA concluída (todas as janelas do arquivo geraram material): sobe como arquivo_salvo com lido:true.
function marcarLido(id){
 var a=A[id];if(!a||a.removido||a.lido)return Promise.resolve(false);
 a.lido=true;a.lido_em=agora();
 return col('arquivos').put(a).then(function(){return enviarEventos([['arquivo_salvo',pArq(a)]])}).then(function(){return true});
}
function moverArquivo(id,tid,como){
 var a=arquivo(id);if(!a||!topico(tid))return Promise.resolve(false);
 a.topico_id=tid;a.classif=como||'manual';
 return col('arquivos').put(a).then(function(){return enviarEventos([['arquivo_salvo',pArq(a)]])}).then(function(){return true});
}

/* ---- Sincronização entre aparelhos (sincronia.js) ----
   O que desce do servidor entra aqui sem emitir evento (não sobe de volta como novo). Regras de fusão em sincronia.js. */
function mapaDe(tipo){return tipo==='disciplinas'?D:(tipo==='topicos'?T:A)}
// decidir(tipo,local,linha) e registroDe(tipo,linha) vêm de sincronia.js (lógica pura, testada em Node).
function aplicarRemoto(tipo,itens,decidir,registroDe){
 var m=mapaDe(tipo),regs=[],novos=0,atual=0,apagar=[];
 itens.forEach(function(r){
  var loc=m[r.id],d=decidir(tipo,loc,r);
  if(d.acao==='criar'){var x=registroDe(tipo,r);m[x.id]=x;regs.push(x);novos++}
  else if(d.acao==='atualizar'){
   Object.keys(d.campos).forEach(function(k){loc[k]=d.campos[k]});regs.push(loc);atual++;
   if(tipo==='arquivos'&&d.campos.removido)apagar.push(loc.id);
  }
 });
 return Promise.resolve(regs.length?col(tipo).putVarios(regs):0).then(function(){
  // arquivo removido em outro aparelho: o texto e o original saem daqui também (como na remoção local)
  return apagar.reduce(function(p,id){return p.then(function(){return trechosDe(id)}).then(function(l){return Promise.all(l.map(function(t){return col('trechos').del(t.id)}))}).then(function(){return col('blobs').del(id)})},Promise.resolve());
 }).then(function(){return {novos:novos,atualizados:atual}});
}
function contaTrechos(aid){return col('trechos').contarPorIndice('arquivo_id',aid)}
// Arquivos trazidos do servidor cujos trechos ainda não chegaram todos: [{id,total,desde}] (desde = próximo trecho a pedir).
function arquivosIncompletos(){
 var ls=ativos(A).filter(function(a){return a.baixando});
 return ls.reduce(function(p,a){
  return p.then(function(out){
   return contaTrechos(a.id).then(function(n){
    if(n>=a.total_trechos)return completar(a.id).then(function(){return out});
    out.push({id:a.id,total:a.total_trechos,desde:n});return out;
   });
  });
 },Promise.resolve([]));
}
function completar(aid){
 var a=A[aid];if(!a)return Promise.resolve();
 return trechosDe(aid).then(function(l){return hashTexto(l)}).then(function(h){
  a.hash=h;a.status='ok';a.baixando=false;return col('arquivos').put(a);
 });
}
// Página de trechos (já em ordem, sem buracos). Quando o arquivo fica completo, ele passa a valer (status ok) e ganha o hash do texto.
function aplicarTrechos(aid,linhas){
 var a=A[aid];if(!a||a.removido)return Promise.resolve(false);
 var regs=linhas.map(function(l){return {id:aid+':'+l.n,arquivo_id:aid,n:l.n,pagina:l.pagina===undefined?null:l.pagina,texto:l.texto}});
 return col('trechos').putVarios(regs).then(function(){return contaTrechos(aid)}).then(function(n){
  if(n<a.total_trechos)return false;
  return completar(aid).then(function(){return true});
 });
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

function erroDup(m){var e=new Error(m);e.codigo='duplicado';return e}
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
// opts.nome: nome exibido (na importação por zip, inclui o caminho dentro das pastas). opts.classif: marca de classificação pendente.
function importar(file,tid,cb,opts){
 opts=opts||{};
 var nome=opts.nome||file.name,tipo=ext(nome);
 if(!tipo)return Promise.reject(new Error(nome+': formato não aceito. Use PDF, TXT ou MD.'));
 if(!topico(tid))return Promise.reject(new Error('Escolha um tópico.'));
 if(file.size>TAM_MAX)return Promise.reject(new Error(nome+': maior que 50 MB.'));
 if(file.size===0)return Promise.reject(new Error(nome+': arquivo vazio.'));
 if(arquivosDe(tid).some(function(a){return a.nome===nome&&a.tamanho===file.size}))return Promise.reject(erroDup(nome+': já enviado neste tópico.'));
 var a={id:DB.uuid(),topico_id:tid,nome:nome.slice(0,300),tipo:tipo,tamanho:file.size,paginas:null,total_trechos:0,sem_texto:false,status:'extraindo',enviado:false,lido:false,criado:agora()};
 A[a.id]=a;
 function desfaz(){delete A[a.id];return col('blobs').del(a.id)}
 return col('blobs').put({id:a.id,blob:file}).then(function(){return tipo==='pdf'?lerPdf(file,cb):lerTexto(file)}).then(function(res){
  return hashTexto(res.trechos).then(function(h){
  var dup=h&&ativos(A).filter(function(x){return x.id!==a.id&&x.hash===h})[0];
  if(dup)throw erroDup('já enviado, mesmo conteúdo de "'+dup.nome+'"');
  a.hash=h;if(opts.classif)a.classif=opts.classif;
  a.paginas=res.paginas;a.total_trechos=res.trechos.length;a.sem_texto=!res.trechos.length;a.status=a.sem_texto?'sem_texto':'ok';
  var regs=res.trechos.map(function(t){return {id:a.id+':'+t.n,arquivo_id:a.id,n:t.n,pagina:t.pagina,texto:t.texto}});
  var ev=[['arquivo_salvo',pArq(a)]].concat(res.trechos.map(function(t){return ['arquivo_trecho',{arquivo_id:a.id,n:t.n,pagina:t.pagina,texto:t.texto}]}));
  return col('trechos').putVarios(regs).then(function(){return col('arquivos').put(a)}).then(function(){return enviarEventos(ev)}).then(function(){if(window.AUTO&&AUTO.arquivoPronto)AUTO.arquivoPronto(a);return a});
  });
 }).catch(function(e){
  if(e&&e.codigo==='duplicado')return desfaz().then(function(){throw erroDup(nome+': '+e.message)});
  var msg=e&&e.name==='PasswordException'?'protegido por senha':(e&&e.name==='InvalidPDFException'?'PDF inválido ou corrompido':(e&&e.message)||'falha na leitura');
  return desfaz().then(function(){throw new Error(nome+': '+msg+'.')});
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
 addDisciplina:addDisciplina,addTopico:addTopico,acharDisciplina:acharDisciplina,acharTopico:acharTopico,garantirDisciplina:garantirDisciplina,garantirTopico:garantirTopico,renomearDisciplina:renomearDisciplina,renomearTopico:renomearTopico,marcarLido:marcarLido,todosArquivos:todosArquivos,norm:norm,removerArquivo:removerArquivo,removerTopico:removerTopico,removerDisciplina:removerDisciplina,
 aplicarRemoto:aplicarRemoto,arquivosIncompletos:arquivosIncompletos,aplicarTrechos:aplicarTrechos,importar:importar,semTopico:semTopico,moverArquivo:moverArquivo,atualizarArquivo:atualizarArquivo,arquivo:arquivo,jaEnviado:jaEnviado,atualizarCatalogo:atualizarCatalogo,SEM_TOPICO:SEM_T,SEM_DISC:SEM_D,enviarPendentes:enviarPendentes,pendentesEnvio:pendentesEnvio,dividir:dividir,ext:ext};
})();
