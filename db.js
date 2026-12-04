/* Banco local (IndexedDB) e fila de eventos. Tudo que o app grava passa por aqui. */
(function(){
'use strict';
var NOME='aprovacao-sefaz',VERSAO=7,db=null,mem={},memCards={},memCol={};
var ST={persistente:null,idb:true};

function uuid(){
 if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
 var b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
 var h=Array.prototype.map.call(b,function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
 return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}

function abrir(){
 return new Promise(function(ok){
  if(!window.indexedDB){ST.idb=false;return ok(null)}
  var rq;try{rq=indexedDB.open(NOME,VERSAO)}catch(e){ST.idb=false;return ok(null)}
  rq.onupgradeneeded=function(){
   var d=rq.result;
   if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');
   if(!d.objectStoreNames.contains('fila')){var f=d.createObjectStore('fila',{keyPath:'id'});f.createIndex('ts','ts')}
   if(!d.objectStoreNames.contains('cards')){var c=d.createObjectStore('cards',{keyPath:'id'});c.createIndex('due','due')}
   ['disciplinas','topicos','arquivos','blobs','historico','audios','materiais'].forEach(function(n){if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:'id'})});
   if(!d.objectStoreNames.contains('trechos')){var t=d.createObjectStore('trechos',{keyPath:'id'});t.createIndex('arquivo_id','arquivo_id')}
   if(!d.objectStoreNames.contains('questoes')){var q=d.createObjectStore('questoes',{keyPath:'id'});q.createIndex('topico_id','topico_id');q.createIndex('due','due')}
  };
  rq.onsuccess=function(){db=rq.result;db.onversionchange=function(){db.close()};ok(db)};
  rq.onerror=function(){ST.idb=false;ok(null)};
  rq.onblocked=function(){ok(null)};
 });
}
function tx(store,modo,fn){
 return new Promise(function(ok,err){
  if(!db)return ok(fn(null,null));
  var t=db.transaction(store,modo),s=t.objectStore(store),r=fn(s,t);
  t.oncomplete=function(){ok(r&&r.result!==undefined?r.result:r)};
  t.onerror=t.onabort=function(){err(t.error)};
 });
}
function get(k){
 if(!db)return Promise.resolve(mem[k]);
 return new Promise(function(ok,err){var r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
}
function set(k,v){
 if(!db){mem[k]=v;return Promise.resolve()}
 return tx('kv','readwrite',function(s){s.put(v,k)});
}
function del(k){
 if(!db){delete mem[k];return Promise.resolve()}
 return tx('kv','readwrite',function(s){s.delete(k)});
}

/* ---- Fila de eventos ---- */
var filaMem=[],ouvintes=[],ouvEv=[];
function avisar(){contar().then(function(n){ouvintes.forEach(function(f){try{f(n)}catch(e){}})})}
function onFila(f){ouvintes.push(f)}
// Quem quiser espelhar os eventos assim que são criados (o Histórico guarda uma cópia local).
function onEvento(f){ouvEv.push(f)}
function contar(){
 if(!db)return Promise.resolve(filaMem.length);
 return new Promise(function(ok,err){var r=db.transaction('fila').objectStore('fila').count();r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
}
var ultimoTs=0;
// Cada evento ganha um instante maior que o anterior, para a ordem de envio ser a ordem de criação.
function proximoTs(){var t=Math.max(Date.now(),ultimoTs+1);ultimoTs=t;return new Date(t).toISOString()}
function novoEvento(tipo,payload){return {id:uuid(),tipo:tipo,payload:payload||{},ts:proximoTs(),tentativas:0}}
function enfileirar(tipo,payload){return enfileirarLote([[tipo,payload]]).then(function(l){return l[0]})}
function enfileirarLote(itens){
 var es=itens.map(function(i){return novoEvento(i[0],i[1])});
 var p=db?tx('fila','readwrite',function(s){es.forEach(function(e){s.put(e)})}):(es.forEach(function(e){filaMem.push(e)}),Promise.resolve());
 return p.then(function(){avisar();ouvEv.forEach(function(f){try{f(es)}catch(e){}});return es});
}
function lote(max){
 if(!db)return Promise.resolve(filaMem.slice(0,max));
 return new Promise(function(ok,err){
  var out=[],c=db.transaction('fila').objectStore('fila').index('ts').openCursor();
  c.onsuccess=function(){var x=c.result;if(x&&out.length<max){out.push(x.value);x.continue()}else ok(out)};
  c.onerror=function(){err(c.error)};
 });
}
function remover(ids){
 if(!ids.length)return Promise.resolve();
 if(!db){filaMem=filaMem.filter(function(e){return ids.indexOf(e.id)<0});avisar();return Promise.resolve()}
 return tx('fila','readwrite',function(s){ids.forEach(function(i){s.delete(i)})}).then(avisar);
}

/* ---- Coleções genéricas (catálogo, arquivos, trechos, blobs) ---- */
function col(nome){
 var m=function(){return memCol[nome]||(memCol[nome]={})};
 return {
  todos:function(){
   if(!db)return Promise.resolve(Object.keys(m()).map(function(k){return m()[k]}));
   return new Promise(function(ok,err){var r=db.transaction(nome).objectStore(nome).getAll();r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
  },
  get:function(id){
   if(!db)return Promise.resolve(m()[id]);
   return new Promise(function(ok,err){var r=db.transaction(nome).objectStore(nome).get(id);r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
  },
  porIndice:function(idx,valor){
   if(!db)return Promise.resolve(Object.keys(m()).map(function(k){return m()[k]}).filter(function(x){return x[idx]===valor}));
   return new Promise(function(ok,err){var r=db.transaction(nome).objectStore(nome).index(idx).getAll(valor);r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
  },
  contarPorIndice:function(idx,valor){
   if(!db)return Promise.resolve(Object.keys(m()).map(function(k){return m()[k]}).filter(function(x){return x[idx]===valor}).length);
   return new Promise(function(ok,err){var r=db.transaction(nome).objectStore(nome).index(idx).count(valor);r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
  },
  put:function(v){return this.putVarios([v])},
  putVarios:function(vs){
   if(!db){vs.forEach(function(v){m()[v.id]=v});return Promise.resolve()}
   return tx(nome,'readwrite',function(s){vs.forEach(function(v){s.put(v)})});
  },
  del:function(id){
   if(!db){delete m()[id];return Promise.resolve()}
   return tx(nome,'readwrite',function(s){s.delete(id)});
  },
  limpar:function(){
   if(!db){memCol[nome]={};return Promise.resolve()}
   return tx(nome,'readwrite',function(s){s.clear()});
  }
 };
}

/* ---- Cartões (agendamento FSRS) ---- */
var cards={
 todos:function(){
  if(!db)return Promise.resolve(Object.keys(memCards).map(function(k){return memCards[k]}));
  return new Promise(function(ok,err){var r=db.transaction('cards').objectStore('cards').getAll();r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
 },
 put:function(c){
  if(!db){memCards[c.id]=c;return Promise.resolve()}
  return tx('cards','readwrite',function(s){s.put(c)});
 },
 semear:function(lista){
  if(!db){lista.forEach(function(c){if(!memCards[c.id])memCards[c.id]=c});return Promise.resolve()}
  return tx('cards','readwrite',function(s){lista.forEach(function(c){var g=s.get(c.id);g.onsuccess=function(){if(!g.result)s.put(c)}})});
 },
 apagar:function(ids){
  if(!db){ids.forEach(function(i){delete memCards[i]});return Promise.resolve()}
  return tx('cards','readwrite',function(s){ids.forEach(function(i){s.delete(i)})});
 },
 limpar:function(){
  if(!db){memCards={};return Promise.resolve()}
  return tx('cards','readwrite',function(s){s.clear()});
 }
};

/* ---- Limpeza total do aparelho ----
   Apaga todos os stores (menos kv) e as chaves de kv que não estão em `manter` (id do aparelho, cache da prioridade etc.). */
function limparTudo(manter){
 manter=manter||[];
 var guarda={};manter.forEach(function(k){if(mem[k]!==undefined)guarda[k]=mem[k]});
 mem=guarda;memCards={};memCol={};filaMem=[];
 if(!db)return Promise.resolve();
 return new Promise(function(ok,err){
  var nomes=Array.prototype.slice.call(db.objectStoreNames);
  var t=db.transaction(nomes,'readwrite');
  nomes.forEach(function(n){
   var s=t.objectStore(n);
   if(n!=='kv'){s.clear();return}
   var c=s.openKeyCursor();
   c.onsuccess=function(){var x=c.result;if(x){if(manter.indexOf(x.key)<0)s.delete(x.key);x.continue()}};
  });
  t.oncomplete=function(){ok()};t.onerror=t.onabort=function(){err(t.error)};
 }).then(avisar);
}

/* ---- Armazenamento persistente ---- */
function persistencia(){
 if(!(navigator.storage&&navigator.storage.persist))return Promise.resolve(null);
 return navigator.storage.persisted().then(function(j){return j?true:navigator.storage.persist()}).then(function(r){ST.persistente=!!r;return set('persistente',ST.persistente).then(function(){return ST.persistente})}).catch(function(){return null});
}
function uso(){
 if(!(navigator.storage&&navigator.storage.estimate))return Promise.resolve(null);
 return navigator.storage.estimate().then(function(e){return {usado:e.usage||0,cota:e.quota||0}}).catch(function(){return null});
}

/* ---- Identificação do aparelho ---- */
function dispositivo(){
 return get('dispositivo').then(function(d){if(d)return d;d=uuid();return set('dispositivo',d).then(function(){return d})});
}

window.DB={
 pronto:null,estado:ST,uuid:uuid,get:get,set:set,del:del,
 enfileirar:enfileirar,onEvento:onEvento,lote:lote,remover:remover,contar:contar,onFila:onFila,
 cards:cards,col:col,limparTudo:limparTudo,enfileirarLote:enfileirarLote,persistencia:persistencia,uso:uso,dispositivo:dispositivo
};
window.DB.pronto=abrir().then(function(){return persistencia()}).then(function(){return contar()});
})();
