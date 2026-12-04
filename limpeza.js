/* "Começar do zero": limpeza total, uma vez por aparelho (época zero_1).
   Na primeira abertura depois desta versão (kv "limpeza_zero_1" ausente) o app mostra uma tela cheia de confirmação e não inicia mais nada.
   Ao tocar no botão: (1) pede ao servidor (api/ia.js, ação limpar) para limpar as tabelas e o Storage, uma única vez por época;
   (2) só se o servidor respondeu ok, apaga o aparelho (todos os stores do IndexedDB e o estado do app, menos id do aparelho e cache da prioridade);
   (3) grava a flag e recarrega. Se o servidor falhar ou não houver rede, nada local é apagado e dá para tentar de novo.
   O código de acesso (localStorage), o token da OpenAI e os modelos (servidor) continuam. */
(function(){
'use strict';
var EPOCA='zero_1',FLAG='limpeza_zero_1',MANTER=['dispositivo','persistente','prioridade',FLAG];
var BYPASS='aprovacao-sefaz-limpeza-feita';   // só os testes automatizados usam: marca a época como feita, sem apagar nada
var ocupado=false;

function token(){try{return localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

function tela(msg,erro){
 var app=document.getElementById('app');if(!app)return;
 app.innerHTML='<div class="gate limpa"><div class="gate-c"><h1>Começar do zero</h1>'+
  '<p>Você pediu para limpar tudo. Isso apaga disciplinas, tópicos, arquivos, cartões, questões, respostas, redações e histórico, neste aparelho e no servidor. O token da OpenAI, os modelos e o código de acesso continuam.</p>'+
  '<p>Não dá para desfazer.</p>'+
  '<div class="err" id="limpa-msg" role="status" aria-live="polite">'+(msg?esc(msg):'')+'</div>'+
  '<button type="button" id="limpa-ok"'+(ocupado?' disabled':'')+'>'+(ocupado?'Limpando...':(erro?'Tentar de novo':'Limpar tudo e começar'))+'</button></div></div>';
 var b=document.getElementById('limpa-ok');
 if(b)b.addEventListener('click',executar);
}

function pedirServidor(){
 return DB.dispositivo().then(function(disp){
  return fetch('/api/ia',{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify({acao:'limpar',epoca:EPOCA,dispositivo:disp})});
 }).then(function(r){
  return r.json().catch(function(){return {}}).then(function(j){
   if(r.ok&&j&&j.ok)return j;
   var e=new Error((j&&j.mensagem)||(r.status===401?'O código de acesso expirou neste aparelho. Entre de novo.':'O servidor não respondeu direito.'));e.status=r.status;throw e;
  });
 });
}

function executar(){
 if(ocupado)return;
 if(!navigator.onLine){tela('Sem rede. A limpeza precisa de internet para limpar também o servidor. Nada foi apagado.',true);return}
 ocupado=true;tela('Limpando o servidor...',false);
 pedirServidor().then(function(){
  var m=document.getElementById('limpa-msg');if(m)m.textContent='Servidor limpo. Limpando este aparelho...';
  // só depois do ok do servidor
  return DB.limparTudo(MANTER);
 }).then(function(){
  return DB.set(FLAG,new Date().toISOString());
 }).then(function(){
  location.hash='#inicio';location.reload();
 }).catch(function(e){
  ocupado=false;
  tela('Não foi possível limpar agora: '+(e&&e.message||'falha')+' Nada neste aparelho foi apagado. Toque para tentar de novo.',true);
 });
}

// Chamada no início do app: se a limpeza ainda não foi feita neste aparelho, mostra a tela e nunca resolve (o app não inicia).
function barreira(){
 return DB.pronto.then(function(){return DB.get(FLAG)}).then(function(feita){
  if(feita)return;
  var teste=null;try{teste=localStorage.getItem(BYPASS)}catch(e){}
  if(teste==='1')return DB.set(FLAG,'teste');
  // Aparelho novo (nada guardado) e o servidor já foi limpo por outro aparelho: não há o que apagar, entra direto e traz o material do servidor.
  return servidorJaLimpoEAparelhoVazio().then(function(pular){
   if(pular)return DB.set(FLAG,'servidor_ja_limpo');
   if(window.SYNC&&SYNC.travar)SYNC.travar();
   tela('',false);
   return new Promise(function(){});
  });
 });
}
function servidorJaLimpoEAparelhoVazio(){
 if(!navigator.onLine||!token())return Promise.resolve(false);
 return Promise.all([DB.get('estado'),DB.col('disciplinas').todos(),DB.contar()]).then(function(a){
  if(a[0]||a[1].length||a[2])return false;
  return fetch('/api/historico',{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify({acao:'epoca',id:EPOCA})}).then(function(r){return r.json()}).then(function(j){return !!(j&&j.ok&&j.concluida)});
 }).catch(function(){return false});
}

window.LIMP={barreira:barreira,executar:executar,EPOCA:EPOCA,FLAG:FLAG,MANTER:MANTER};
})();
