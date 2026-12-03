/* Banco local (IndexedDB) e fila de eventos. Tudo que o app grava passa por aqui. */
(function(){
'use strict';
var NOME='aprovacao-sefaz',VERSAO=2,db=null,mem={},memCards={};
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
var filaMem=[],ouvintes=[];
function avisar(){contar().then(function(n){ouvintes.forEach(function(f){try{f(n)}catch(e){}})})}
function onFila(f){ouvintes.push(f)}
function contar(){
 if(!db)return Promise.resolve(filaMem.length);
 return new Promise(function(ok,err){var r=db.transaction('fila').objectStore('fila').count();r.onsuccess=function(){ok(r.result)};r.onerror=function(){err(r.error)}});
}
function enfileirar(tipo,payload){
 var e={id:uuid(),tipo:tipo,payload:payload||{},ts:new Date().toISOString(),tentativas:0};
 var p=db?tx('fila','readwrite',function(s){s.put(e)}):(filaMem.push(e),Promise.resolve());
 return p.then(function(){avisar();return e});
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
 limpar:function(){
  if(!db){memCards={};return Promise.resolve()}
  return tx('cards','readwrite',function(s){s.clear()});
 }
};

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
 enfileirar:enfileirar,lote:lote,remover:remover,contar:contar,onFila:onFila,
 cards:cards,persistencia:persistencia,uso:uso,dispositivo:dispositivo
};
window.DB.pronto=abrir().then(function(){return persistencia()}).then(function(){return contar()});
})();
