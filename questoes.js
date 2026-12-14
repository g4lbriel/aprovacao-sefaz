/* Banco de questões no estilo Cesgranrio (window.QB; também usável em Node nos testes, com DB, SYNC, FSRS e CALC em globalThis).
   Cada questão: múltipla escolha de 5 alternativas, uma correta, com o porquê de cada alternativa, a pegadinha usada e a fonte.
   As questões nascem de duas origens: IA (api/questoes.js, em lotes, conferidas contra o texto) e código (calculo.js, verificadas).
   Ficam no IndexedDB (store "questoes") com o estado FSRS de cada uma: errou = Again, acertou = Good, sem escolha de nota.
   Política de uso: o estudo da parte usa questões ainda não vistas; nas revisões, questões não vistas das partes já lidas têm
   prioridade, e uma questão já vista só volta quando o FSRS a marca como vencida (as erradas primeiro). */
(function(root,factory){
 var g=typeof globalThis!=='undefined'?globalThis:root;
 var Q=factory(g);
 if(typeof module==='object'&&module.exports)module.exports=Q;
 if(g.window===undefined||g.window===g||typeof window!=='undefined')g.QB=Q;
})(this,function(W){
'use strict';

var CONFIG={
 POR_JANELA:18,              // meta de questões por janela (parte de uns 10 mil caracteres), IA e cálculo somados
 LOTE:6,                     // questões pedidas por chamada (cabem nos 60 s do servidor)
 MAX_CHAMADAS:6,             // teto de chamadas por geração de uma janela
 SEM_NOVAS_MAX:2,            // para depois de tantas chamadas seguidas que só trouxeram repetição
 FOCOS:3,                    // o texto da janela é dividido em até 3 focos, usados em rodízio
 CALC_JANELA:{mista:4,pura:8}, // cota de questões de cálculo por janela (tópicos com família de cálculo)
 CALC_MISSAO:{mista:1/3,pura:1/2}, // parte das questões da missão que vem do cálculo, quando há IA
 MISSAO_N:6,                 // questões da parte na missão
 REVISAO_MAX:4,              // questões vencidas (FSRS) que entram na missão
 JACCARD_MAX:0.6,
 ROTA:'/api/questoes'
};

/* Pegadinhas: mesma lista fechada de api/_lib/ia/estilo.js (o teste t-qb confere). */
var TRUQUES=[['absoluta','Palavra absoluta'],['vizinho','Conceito vizinho'],['quem','Trocou quem faz'],['inverteu','Inverteu requisito ou relação'],['numero','Trocou prazo ou número'],['nao_responde','Verdadeira, mas não responde'],['sigla','Sigla ou versão trocada'],['generaliza','Generalização indevida'],['excecao','Exceção esquecida'],['norma','Contrariou a norma ou o padrão']];

var mapa={},seq=0,carregado=null,emVoo={},ocupadas=0,gancho={emitir:null};
var F=null;

/* ---------- Texto ---------- */
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function palavras(s){var o={};norm(s).split(' ').forEach(function(w){if(w.length>=4)o[w]=1});return o}
function jaccard(a,b){var ka=Object.keys(a),kb=Object.keys(b);if(!ka.length||!kb.length)return 0;var i=0;ka.forEach(function(k){if(b[k])i++});return i/(ka.length+kb.length-i)}
function repetidaDe(enunciado,lista){
 var n=norm(enunciado),p=palavras(enunciado);
 for(var i=0;i<lista.length;i++){if(lista[i].n===n||jaccard(lista[i].p,p)>=CONFIG.JACCARD_MAX)return true}
 return false;
}
function agora(){return new Date()}
function uuid(){return (W.DB&&W.DB.uuid)?W.DB.uuid():(W.crypto&&W.crypto.randomUUID?W.crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16)}))}

/* ---------- FSRS (mesma biblioteca e configuração dos cartões) ---------- */
function fsrs(){return F||(F=W.FSRS.fsrs(W.FSRS.generatorParameters({enable_short_term:false,enable_fuzz:true})))}
function paraFsrs(x){return {due:new Date(x.due),stability:x.stability,difficulty:x.difficulty,elapsed_days:x.elapsed_days,scheduled_days:x.scheduled_days,reps:x.reps,lapses:x.lapses,learning_steps:x.learning_steps||0,state:x.state,last_review:x.last_review?new Date(x.last_review):undefined}}
function deFsrs(k){return {due:new Date(k.due).toISOString(),stability:k.stability,difficulty:k.difficulty,elapsed_days:k.elapsed_days,scheduled_days:k.scheduled_days,reps:k.reps,lapses:k.lapses,learning_steps:k.learning_steps||0,state:k.state,last_review:k.last_review?new Date(k.last_review).toISOString():null}}
function fsrsNovo(){return deFsrs(W.FSRS.createEmptyCard(agora()))}

/* ---------- Banco ---------- */
function col(){return W.DB.col('questoes')}
function iniciar(){
 if(carregado)return carregado;
 carregado=Promise.resolve(W.DB&&W.DB.pronto).then(function(){return col().todos()}).then(function(l){
  mapa={};l.forEach(function(q){mapa[q.id]=q;if((q.ordem||0)>seq)seq=q.ordem});
 }).catch(function(){mapa={}});
 return carregado;
}
function vivas(){return Object.keys(mapa).map(function(k){return mapa[k]}).filter(function(q){return !q.removida})}
function doTopico(tid){return vivas().filter(function(q){return q.topico_id===tid})}
function porOrdem(a,b){return (a.ordem||0)-(b.ordem||0)}
function emitir(tipo,p){
 try{if(gancho.emitir)gancho.emitir(tipo,p);else if(W.SYNC)W.SYNC.registrar(tipo,p)}catch(e){}
}
function ligar(o){if(o&&o.emitir)gancho.emitir=o.emitir}

// Completa uma questão vinda do servidor ou do cálculo com os campos do banco.
function montar(b,a,origem){
 var q={id:uuid(),topico_id:a.tid,janela:String(a.janela),enunciado:b.enunciado,alternativas:b.alternativas.slice(),correta:b.correta,porques:(b.porques||[]).slice(),
  truque:b.truque||null,tema:b.tema||null,fonte:b.fonte||null,origem:origem,assinatura:b.assinatura||('ia:'+norm(b.enunciado).slice(0,80)),criada_em:agora().toISOString(),ordem:++seq,
  fsrs:fsrsNovo(),vista:0,ultima:null,removida:false};
 q.due=q.fsrs.due;
 if(origem==='calculo'){q.familia=b.familia;q.semente=b.semente;q.resolucao=(b.resolucao||[]).slice();q.verificacao=b.verificacao||''}
 if(b.modelo)q.modelo=b.modelo;
 return q;
}
function guardar(lista){
 if(!lista.length)return Promise.resolve();
 lista.forEach(function(q){mapa[q.id]=q});
 return col().putVarios(lista).then(function(){
  emitir('questao_criada',{questoes:lista.map(function(q){return snapshot(q)}),topico_id:lista[0].topico_id,janela:lista[0].janela});
 });
}
function snapshot(q){
 var o={id:q.id,topico_id:q.topico_id,janela:q.janela,enunciado:q.enunciado,alternativas:q.alternativas,correta:q.correta,porques:q.porques,truque:q.truque,tema:q.tema,fonte:q.fonte,origem:q.origem,assinatura:q.assinatura,criada_em:q.criada_em};
 if(q.familia){o.familia=q.familia;o.semente=q.semente;o.resolucao=q.resolucao;o.verificacao=q.verificacao}
 if(q.modelo)o.modelo=q.modelo;
 return o;
}

/* ---------- Cálculo (calculo.js): determinista por semente, sem rede ---------- */
function temCalculo(tid,nome){return !!(W.CALC&&W.CALC.temFamilia(tid,nome))}
function puro(tid,nome){return !!(W.CALC&&W.CALC.topicoPuro&&W.CALC.topicoPuro(tid,nome))}
// a.familias (opcional): só estas famílias (as do assunto que a missão ensinou; lista vazia = nenhum cálculo).
function gerarCalculo(a,quota){
 if(!temCalculo(a.tid,a.topico)||a.semCalc||(Array.isArray(a.familias)&&!a.familias.length))return [];
 var C=W.CALC,existentes=doTopico(a.tid).filter(function(q){return q.origem==='calculo'}),naJanela=existentes.filter(function(q){return q.janela===String(a.janela)}).length;
 var falta=quota-naJanela;if(falta<=0)return [];
 var evitar={},enun={};existentes.forEach(function(q){evitar[q.assinatura]=1;enun[norm(q.enunciado)]=1});
 var base=C.hash32('qb#'+a.tid+'#'+a.janela+'#'+existentes.length),R=C.rng(C.hash32('qb-ordem#'+a.tid+'#'+a.janela)),fams=R.shuffle(Array.isArray(a.familias)?a.familias.slice():C.familiasDoTopico(a.tid,a.topico)),out=[];
 for(var j=0;j<falta*8&&out.length<falta;j++){
  var I=C.gerar(fams[j%fams.length],(base+j*7919)>>>0,evitar);
  if(!I)continue;
  evitar[I.assinatura]=1;
  var s=C.paraSim(I);
  if(enun[norm(s.enunciado)])continue;   // mesmo enunciado com outras alternativas (ex.: "p é falsa, q é falsa...") parece repetida: tenta outra semente
  enun[norm(s.enunciado)]=1;out.push(montar(s,a,'calculo'));
 }
 return out;
}

/* ---------- Geração por IA, em lotes ---------- */
function token(){try{return W.localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function chamar(corpo){
 return W.fetch(CONFIG.ROTA,{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify(corpo)}).then(function(r){
  return r.json().catch(function(){return {ok:false,mensagem:'Resposta inválida do servidor.'}}).then(function(j){
   if(r.status===401)return {ok:false,erro:'nao_autorizado',mensagem:'O código de acesso expirou neste aparelho. Entre de novo.'};
   return j;
  });
 }).catch(function(){return {ok:false,erro:'rede',mensagem:'Sem conexão. Esta ação precisa de internet.'}});
}
// Divide os trechos em até FOCOS grupos de ids, usados em rodízio para espalhar as perguntas pelo conteúdo.
function focos(trechos){
 var ids=(trechos||[]).map(function(t){return t.id}),k=Math.max(1,Math.min(CONFIG.FOCOS,ids.length)),tam=Math.ceil(ids.length/k),out=[];
 for(var i=0;i<ids.length;i+=tam)out.push(ids.slice(i,i+tam));
 return out.length?out:[[]];
}
function evitarDe(a){
 var l=(a.evitar||[]).concat(doTopico(a.tid).map(function(q){return q.enunciado}));
 return l.slice(-400);
}
function contarJanela(tid,janela,origem){return doTopico(tid).filter(function(q){return q.janela===String(janela)&&(!origem||q.origem===origem)}).length}

function gerar(a){
 var janela=String(a.janela!==undefined?a.janela:a.j),meta=a.meta||CONFIG.POR_JANELA;
 a=Object.assign({},a,{janela:janela});
 var res={ok:true,n:0,total:0,ia:0,calculo:0,chamadas:0,parou:''};
 var ehP=puro(a.tid,a.topico),quota=temCalculo(a.tid,a.topico)&&!a.semCalc&&!(Array.isArray(a.familias)&&!a.familias.length)?Math.min(Math.round(meta*(ehP?CONFIG.CALC_MISSAO.pura:CONFIG.CALC_MISSAO.mista)),ehP?CONFIG.CALC_JANELA.pura:CONFIG.CALC_JANELA.mista):0;
 var calc=gerarCalculo(a,quota);
 res.calculo=calc.length;
 var p=guardar(calc);
 if(a.semIA||!a.trechos||!a.trechos.length)return p.then(function(){res.n=calc.length;res.total=contarJanela(a.tid,janela);res.parou='sem_ia';return res});
 var metaIA=meta-quota,fs=focos(a.trechos),semNovas=0,erro=null;
 function passo(i){
  var tem=contarJanela(a.tid,janela,'ia');
  if(tem>=metaIA||i>=CONFIG.MAX_CHAMADAS||semNovas>=CONFIG.SEM_NOVAS_MAX){res.parou=tem>=metaIA?'meta':(semNovas>=CONFIG.SEM_NOVAS_MAX?'repetidas':'limite');return null}
  res.chamadas++;
  var corpo={disciplina:a.disciplina,topico:a.topico,trechos:a.trechos,evitar:evitarDe(a),quantidade:Math.min(CONFIG.LOTE,Math.max(2,metaIA-tem+2)),foco:fs[i%fs.length],variacao:i+contarJanela(a.tid,janela,'ia')};
  if(a.parte)corpo.parte=a.parte;
  return chamar(corpo).then(function(j){
   if(!j||!j.ok){erro=j||{};res.parou='erro';return null}
   var exist=doTopico(a.tid).map(function(q){return {n:norm(q.enunciado),p:palavras(q.enunciado)}}),novas=[];
   (j.questoes||[]).forEach(function(b){
    if(repetidaDe(b.enunciado,exist))return;
    exist.push({n:norm(b.enunciado),p:palavras(b.enunciado)});
    b.modelo=j.modelo;
    novas.push(montar(b,a,'ia'));
   });
   if(!novas.length)semNovas++;else semNovas=0;
   res.ia+=novas.length;
   return guardar(novas).then(function(){return passo(i+1)});
  });
 }
 return p.then(function(){return passo(0)}).then(function(){
  res.n=res.ia+res.calculo;res.total=contarJanela(a.tid,janela);
  if(erro&&!res.n&&!res.total){res.ok=false;res.erro=erro.erro||'falha';res.mensagem=erro.mensagem||'Não foi possível gerar as questões agora.'}
  else if(erro){res.aviso=erro.mensagem||''}
  return res;
 });
}

// Gera e grava as questões de uma janela. { tid, j, janela, trechos, disciplina, topico, evitar?, meta?, semIA?, parte? }
// -> Promise<{ok, n (novas nesta chamada), total (da janela), ...}>. Uma geração por janela por vez.
function gerarJanela(a){
 var chave=a.tid+'|'+(a.janela!==undefined?a.janela:a.j);
 if(emVoo[chave])return emVoo[chave];
 ocupadas++;
 var p=iniciar().then(function(){return gerar(a)}).then(function(r){ocupadas--;delete emVoo[chave];return r},function(e){ocupadas--;delete emVoo[chave];return {ok:false,erro:'falha',mensagem:String(e&&e.message||e)}});
 emVoo[chave]=p;
 return p;
}

/* ---------- Escolha das questões ---------- */
function intercalar(ia,calc,k){
 // k questões de cálculo espalhadas entre as da IA
 var out=[],n=ia.length+Math.min(k,calc.length),usadosC=0,i=0,c=0;
 var pos={};for(var x=0;x<Math.min(k,calc.length);x++)pos[Math.min(n-1,Math.floor((x+.5)*n/Math.min(k,calc.length)))]=1;
 for(var t=0;t<n;t++){if(pos[t]&&c<calc.length){out.push(calc[c++]);usadosC++}else if(i<ia.length)out.push(ia[i++]);else if(c<calc.length)out.push(calc[c++])}
 return out;
}
function _novas(tid,o){
 o=o||{};var n=o.n||CONFIG.MISSAO_N;
 var l=doTopico(tid).filter(function(q){return !q.vista&&(o.janela===undefined||o.janela===null||q.janela===String(o.janela))});
 var ia=l.filter(function(q){return q.origem!=='calculo'}).sort(porOrdem),ca=l.filter(function(q){return q.origem==='calculo'}).sort(porOrdem);
 var nome=o.topico||'',ehP=puro(tid,nome),prop=ehP?CONFIG.CALC_MISSAO.pura:CONFIG.CALC_MISSAO.mista;
 var k=ca.length?Math.round(n*prop):0;
 k=Math.max(k,n-ia.length);k=Math.min(k,ca.length,n);   // sem IA suficiente, o cálculo completa
 var qIa=ia.slice(0,n-k);
 return intercalar(qIa,ca.slice(0,k),k).slice(0,n);
}
// Mistura questões de IA e de cálculo já escolhidas (as da parte ensinada), na proporção da missão.
function _misturar(ia,ca,n,tid,nome){
 n=n||CONFIG.MISSAO_N;ia=ia.slice().sort(porOrdem);ca=ca.slice().sort(porOrdem);
 var prop=puro(tid,nome||'')?CONFIG.CALC_MISSAO.pura:CONFIG.CALC_MISSAO.mista,k=ca.length?Math.round(n*prop):0;
 k=Math.max(k,n-ia.length);k=Math.min(k,ca.length,n);
 return intercalar(ia.slice(0,n-k),ca.slice(0,k),k).slice(0,n);
}
function _vencidas(o){
 o=o||{};var t=agora().getTime(),tops=o.topicos&&o.topicos.length?o.topicos:null;
 return vivas().filter(function(q){return q.vista>0&&new Date(q.due).getTime()<=t&&(!tops||tops.indexOf(q.topico_id)>=0)}).sort(function(a,b){
  var ea=a.ultima&&a.ultima.correta===false?0:1,eb=b.ultima&&b.ultima.correta===false?0:1;
  return ea-eb||new Date(a.due)-new Date(b.due)||porOrdem(a,b);
 }).slice(0,o.n||CONFIG.REVISAO_MAX);
}
function _naoVistas(topicos,n){
 var tops=topicos&&topicos.length?topicos:null,por={};
 vivas().filter(function(q){return !q.vista&&(!tops||tops.indexOf(q.topico_id)>=0)}).sort(porOrdem).forEach(function(q){(por[q.topico_id]=por[q.topico_id]||[]).push(q)});
 var ks=Object.keys(por),out=[],i=0;
 while(out.length<(n||CONFIG.MISSAO_N)&&ks.length){   // um de cada tópico por vez, para variar
  var k=ks[i%ks.length],q=por[k].shift();if(q)out.push(q);if(!por[k].length)ks.splice(i%ks.length,1);else i++;
  if(!ks.length)break;
 }
 return out;
}
// Para a revisão: erradas vencidas primeiro, depois questões ainda não vistas, depois as outras vencidas.
function _paraRevisao(o){
 o=o||{};var n=o.n||CONFIG.MISSAO_N,usados={},out=[];
 function mais(l){l.forEach(function(q){if(out.length<n&&!usados[q.id]){usados[q.id]=1;out.push(q)}})}
 var venc=_vencidas({n:1e6,topicos:o.topicos});
 mais(venc.filter(function(q){return q.ultima&&q.ultima.correta===false}));
 mais(_naoVistas(o.topicos,n));
 mais(venc);
 return out;
}
function envolver(f){return function(){var a=arguments;return iniciar().then(function(){return f.apply(null,a)})}}

/* ---------- Sincronização entre aparelhos (sincronia.js) ----------
   Sem eventos: o que desce do servidor não sobe de volta. criar: questões completas (sem ordem); estado: {id,fsrs,vista,ultima}; remover: ids. */
function aplicarRemoto(o){
 return iniciar().then(function(){
  var mud=[],novas=0;
  (o.criar||[]).slice().sort(function(a,b){return String(a.criada_em).localeCompare(String(b.criada_em))||(a.id<b.id?-1:1)}).forEach(function(q){
   if(mapa[q.id])return;
   q.ordem=++seq;
   if(!q.fsrs)q.fsrs=fsrsNovo();
   q.due=q.fsrs.due;
   // Questão de cálculo de antes de a resolução subir ao servidor: refaz pela semente (determinista) e só aceita se o enunciado for o mesmo.
   if(q.origem==='calculo'&&q.familia&&!(q.resolucao&&q.resolucao.length)&&W.CALC&&typeof W.CALC.tentar==='function'){
    try{var I=W.CALC.tentar(q.familia,q.semente);if(I&&I.enunciado===q.enunciado){q.resolucao=I.resolucao.slice();q.verificacao=I.verifica}}catch(e){}
   }
   mapa[q.id]=q;mud.push(q);novas++;
  });
  (o.estado||[]).forEach(function(e){var q=mapa[e.id];if(!q||!e.fsrs)return;q.fsrs=e.fsrs;q.due=e.fsrs.due;q.vista=e.vista;q.ultima=e.ultima;mud.push(q)});
  (o.remover||[]).forEach(function(id){var q=mapa[id];if(q&&!q.removida){q.removida=true;mud.push(q)}});
  return (mud.length?col().putVarios(mud):Promise.resolve()).then(function(){return mud.length});
 });
}

/* ---------- Resposta ---------- */
function responder(id,marcada,extra){
 return iniciar().then(function(){
  var q=mapa[id];if(!q)return Promise.reject(new Error('questão não encontrada'));
  var certa=marcada===q.correta,revisao=q.vista>0,t=agora(),rec=fsrs().repeat(paraFsrs(q.fsrs),t),r=rec[certa?3:1],novo=deFsrs(r.card);
  q.fsrs=novo;q.due=novo.due;q.vista=(q.vista||0)+1;q.ultima={marcada:marcada,correta:certa,em:t.toISOString()};
  var p=snapshot(q);
  p.marcada=marcada;p.correta=certa;p.correta_idx=q.correta;p.estado=novo;p.vista=q.vista;p.revisao=revisao;
  p.marcada_texto='ABCDE'.charAt(marcada)+') '+q.alternativas[marcada];p.correta_texto='ABCDE'.charAt(q.correta)+') '+q.alternativas[q.correta];
  if(extra)Object.keys(extra).forEach(function(k){p[k]=extra[k]});
  return col().put(q).then(function(){emitir('questao_respondida',p);return {correta:certa,estado:novo,questao:q}});
 });
}
function removida(id){
 return iniciar().then(function(){var q=mapa[id];if(!q)return false;q.removida=true;return col().put(q).then(function(){emitir('questao_removida',{id:id,topico_id:q.topico_id});return true})});
}
function contagem(tid){
 var l=doTopico(tid),t=agora().getTime();
 return {total:l.length,vistas:l.filter(function(q){return q.vista>0}).length,vencidas:l.filter(function(q){return q.vista>0&&new Date(q.due).getTime()<=t}).length};
}

var QB={
 CONFIG:CONFIG,TRUQUES:TRUQUES,
 iniciar:iniciar,ligar:ligar,
 gerarJanela:gerarJanela,
 novas:function(tid,o){return iniciar().then(function(){return _novas(tid,o)})},
 vencidas:function(o){return iniciar().then(function(){return _vencidas(o)})},
 naoVistas:function(topicos,n){return iniciar().then(function(){return _naoVistas(topicos,n)})},
 paraRevisao:function(o){return iniciar().then(function(){return _paraRevisao(o)})},
 responder:responder,removida:removida,aplicarRemoto:aplicarRemoto,
 contagem:contagem,
 total:function(){return vivas().length},
 enunciados:function(tid){return doTopico(tid).sort(porOrdem).map(function(q){return q.enunciado})},
 get:function(id){return mapa[id]||null},
 todas:vivas,
 ocupado:function(){return ocupadas>0},
 // versões síncronas, para telas que montam a fila sem esperar (o banco já foi carregado em iniciar())
 sync:{novas:_novas,misturar:_misturar,vencidas:_vencidas,naoVistas:_naoVistas,paraRevisao:_paraRevisao,gerarCalculo:function(a){var l=gerarCalculo(Object.assign({},a,{janela:String(a.janela)}),a.n||CONFIG.MISSAO_N);return guardar(l).then(function(){return l})}},
 util:{norm:norm,jaccard:jaccard,palavras:palavras,focos:focos,repetidaDe:repetidaDe,snapshot:snapshot},
 _reset:function(){mapa={};seq=0;carregado=null;emVoo={};ocupadas=0}
};
return QB;
});
