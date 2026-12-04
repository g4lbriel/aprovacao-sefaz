/* Envio da fila para o servidor. Estado de rede real: navigator.onLine mais o resultado do último envio. */
(function(){
'use strict';
var TOKEN_KEY='aprovacao-sefaz-token',LOTE=100,LOTE_BYTES=1500000;
var S={online:navigator.onLine,enviando:false,erro:'',fila:0,ultimo:null,sujo:false},travado=false;
var ouvintes=[],timer=null,espera=0;
function notificar(){ouvintes.forEach(function(f){try{f(S)}catch(e){}})}
function onMudou(f){ouvintes.push(f)}
function token(){try{return localStorage.getItem(TOKEN_KEY)||''}catch(e){return ''}}

function marcarEstado(){S.sujo=true;DB.set('estado_sujo',true)}

function lerEstadoParaEnvio(){
 return DB.get('estado_sujo').then(function(sujo){
  if(!sujo)return null;
  return Promise.all([DB.get('estado'),DB.get('estado_ts')]).then(function(a){return a[0]?{chave:'app',valor:a[0],ts:a[1]||new Date().toISOString()}:null});
 });
}

function enviar(){
 if(travado||S.enviando)return Promise.resolve();   // travado: durante a limpeza total nada do aparelho sobe ao servidor
 if(!navigator.onLine){S.online=false;notificar();return Promise.resolve()}
 if(!token()){S.erro='sem_token';notificar();return Promise.resolve()}
 S.enviando=true;notificar();
 return Promise.all([DB.lote(LOTE),lerEstadoParaEnvio(),DB.dispositivo()]).then(function(a){
  var todos=a[0],est=a[1],disp=a[2],evs=[],tam=0;
  // Eventos com mapa, questões ou correção completa são grandes: o lote também é limitado em bytes.
  for(var q=0;q<todos.length;q++){var n=JSON.stringify(todos[q]).length;if(evs.length&&tam+n>LOTE_BYTES)break;evs.push(todos[q]);tam+=n}
  if(!evs.length&&!est)return {vazio:true};
  var estTs=est&&est.ts;
  return fetch('/api/sync',{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify({dispositivo:disp,eventos:evs.map(function(e){return {id:e.id,tipo:e.tipo,ts:e.ts,payload:e.payload}}),estado:est})})
  .then(function(r){
   if(r.status===401){S.erro='nao_autorizado';throw new Error('401')}
   if(!r.ok)throw new Error('http '+r.status);
   return r.json();
  }).then(function(j){
   if(!j.ok)throw new Error('resposta');
   var ids=(j.aceitos||[]).concat(j.rejeitados||[]);
   return DB.remover(ids).then(function(){
    if(est)return DB.get('estado_ts').then(function(t){if(t===estTs){S.sujo=false;return DB.del('estado_sujo')}});
   }).then(function(){return {mais:todos.length>=LOTE||evs.length<todos.length}});
  });
 }).then(function(r){
  S.online=true;S.erro='';espera=0;if(!(r&&r.vazio))S.ultimo=new Date();
  S.enviando=false;return DB.contar().then(function(n){
   S.fila=n;notificar();
   if(r&&r.mais)return enviar();
   if(n===0&&window.CONT)return CONT.enviarPendentes().then(function(){notificar()},function(){S.erro=navigator.onLine?'falha':'';espera=Math.min(espera?espera*2:5000,300000);agendar(espera);notificar()});
  });
 }).catch(function(e){
  S.enviando=false;
  if(S.erro!=='nao_autorizado')S.erro=navigator.onLine?'falha':'';
  S.online=navigator.onLine;
  espera=Math.min(espera?espera*2:5000,300000);
  agendar(espera);
  DB.contar().then(function(n){S.fila=n;notificar()});
 });
}
function agendar(ms){clearTimeout(timer);timer=setTimeout(enviar,ms)}

function acordar(){agendar(400)}
function registrar(tipo,payload){return DB.enfileirar(tipo,payload).then(function(){agendar(400)})}
function estadoMudou(){marcarEstado();agendar(1500)}

window.addEventListener('online',function(){S.online=true;espera=0;notificar();agendar(300)});
window.addEventListener('offline',function(){S.online=false;notificar()});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')agendar(500)});
setInterval(function(){if(S.fila>0||S.sujo||(window.CONT&&CONT.pendentesEnvio()))enviar()},60000);

window.SYNC={travar:function(){travado=true;clearTimeout(timer)},acordar:acordar,estado:S,onMudou:onMudou,registrar:registrar,estadoMudou:estadoMudou,enviar:enviar,
 iniciar:function(){
  DB.onFila(function(n){S.fila=n;notificar()});
  return DB.pronto.then(function(){return Promise.all([DB.contar(),DB.get('estado_sujo')])}).then(function(a){S.fila=a[0];S.sujo=!!a[1];notificar();if(S.fila||S.sujo||(window.CONT&&CONT.pendentesEnvio()))agendar(800)});
 }};
})();
