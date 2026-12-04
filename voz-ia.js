/* Voz com IA: comparar a resposta falada com a resposta do cartão e tirar dúvidas por voz (cartões e questões).
   Usa o VOZ para gravar e transcrever (ditado do navegador ou áudio guardado e transcrito no servidor) e o /api/duvida
   para avaliar. O áudio nunca sai do aparelho para o banco de dados e é apagado depois de transcrito (regra do VOZ).
   API para as telas: VIA.cartaoHtml(ctx), VIA.duvidaHtml(ctx), VIA.ligar(). Redação não usa nada daqui. */
(function(){
'use strict';
var MAX_TROCAS=3,TENT_AUTO=3,RETRY_MS=60000,RECENTE_MS=120000;
var EST={},CAMPO={},FILA=[],PARC={},ST={pronto:false,proc:false,ligado:false};
var SVG='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
var VER={mesmo_nucleo:['Mesmo núcleo','ok'],parcial:['Parcial','warn'],incompleta:['Incompleta','warn'],errada:['Errada','bad']};
var NOTAS=['','Errei','Difícil','Bom','Fácil'];

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function el(id){return document.getElementById(id)}
function safe(s){return String(s).replace(/[^A-Za-z0-9_-]/g,'_')}
function token(){try{return localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function agora(){return new Date().toISOString()}
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function paras(t){return String(t||'').split(/\n+/).filter(function(x){return x.trim()}).map(function(x){return '<p>'+esc(x)+'</p>'}).join('')}
function toast(t){var d=document.createElement('div');d.className='toast via-toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},5000)}
function emitir(tipo,p){try{if(window.APP&&APP.emit)APP.emit(tipo,p);else if(window.SYNC)SYNC.registrar(tipo,p)}catch(e){}}
function atualizarVoz(){if(window.VOZ&&VOZ.atualizar)VOZ.atualizar()}

/* ---------- Estado por cartão ou questão ---------- */
function keyResp(id){return 'resp:'+id}
function keyDuv(tipo,id){return 'duv:'+tipo+':'+id}
function fid(k){return (k.indexOf('resp:')===0?'via-r-':'via-d-')+safe(k.replace(/^(resp|duv):/,''))}
function alvoDe(tipo,c){
 var a={tipo:tipo,id:String(c.id),fonte:c.fonte||null,topico_id:c.topico_id||null,disciplina:c.disciplina||'',topico:c.topico||''};
 if(tipo==='cartao'){a.frente=c.frente;a.verso=c.verso}
 else{a.enunciado=c.enunciado;a.alternativas=c.alternativas||[];a.correta=Number.isInteger(c.correta)?c.correta:null;a.marcada=Number.isInteger(c.marcada)?c.marcada:null;a.porques=c.porques||[]}
 return a;
}
function novoEst(k,tipo,alvo){
 var e=EST[k];
 if(!e){e=EST[k]={k:k,tipo:tipo,alvo:alvo,estado:'vazio',texto:'',origem:null,base:'',aberto:false,erro:'',av:null,tid:null,notaFinal:null,modelo:null,reserva:false,trocas:[],conv:null};CAMPO[fid(k)]=k}
 else e.alvo=alvo;
 return e;
}
function respEst(c){return novoEst(keyResp(c.id),'resposta',alvoDe('cartao',c))}
function duvEst(c,tipo){return novoEst(keyDuv(tipo,c.id),'duvida',alvoDe(tipo,c))}
function ctxDe(a){
 return a.tipo==='cartao'?{tipo:'cartao',frente:a.frente,verso:a.verso}
  :{tipo:'questao',enunciado:a.enunciado,alternativas:a.alternativas,correta:a.correta,marcada:a.marcada,porques:a.porques};
}

/* ---------- Fonte: citação e o trecho do arquivo que a contém ---------- */
function obterFonte(a){
 var f=a.fonte;
 if(!f||f.tipo==='calculo'||!(f.citacao||f.arquivo))return Promise.resolve(null);
 var out={citacao:String(f.citacao||'').slice(0,800),arquivo:f.arquivo||'',pagina:f.pagina||null,trecho:''};
 var fim=function(){return (out.citacao||out.trecho)?out:null};
 try{
  var arqs=(window.CONT&&a.topico_id)?CONT.arquivosDe(a.topico_id):[];
  var arq=arqs.filter(function(x){return x.nome===f.arquivo})[0];
  if(!arq||!out.citacao)return Promise.resolve(fim());
  var nc=norm(out.citacao);
  return CONT.trechosDe(arq.id).then(function(l){
   var t=l.filter(function(x){return norm(x.texto).indexOf(nc)>=0})[0];
   if(t)out.trecho=String(t.texto).slice(0,3500);
   return fim();
  }).catch(fim);
 }catch(e){return Promise.resolve(fim())}
}

/* ---------- HTML ---------- */
function micBtn(k,rot,rotParar){
 return '<button type="button" class="btn via-mic" data-via="mic" data-k="'+esc(k)+'" data-mic="'+fid(k)+'" aria-label="'+esc(rot)+'" aria-pressed="false">'+SVG+'<span class="via-ti">'+esc(rot)+'</span><span class="via-tr">'+esc(rotParar||'Parar a gravação')+'</span></button>';
}
function listaHtml(tit,l,cl){return l&&l.length?'<div class="via-l '+cl+'"><p class="lbl">'+tit+'</p><ul>'+l.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':''}
function campo(e,aberto,ph){
 var id=fid(e.k);
 if(window.VOZ)VOZ.opcoes(id,e.tipo==='resposta'
  ?{rot:'Falar minha resposta',ocioso:'',guardado:'Áudio guardado. Comparo com a resposta correta quando a rede voltar.',instantes:'Áudio guardado, transcrevendo para comparar.'}
  :{rot:'Falar minha dúvida',ocioso:'',guardado:'Áudio guardado. Respondo a sua dúvida quando a rede voltar.',instantes:'Áudio guardado, transcrevendo a sua dúvida.'});
 return '<div class="via-comp" data-via-comp="'+esc(e.k)+'"'+(aberto?'':' hidden')+'><textarea id="'+id+'" class="input via-ta" rows="3" aria-label="'+esc(ph)+'" placeholder="'+esc(ph)+'">'+esc(e.texto)+'</textarea><div class="mst" id="mst-'+id+'" role="status" aria-live="polite"></div></div>';
}
function respHtml(e){
 var id=fid(e.k);
 if(e.estado==='enviando')return '<p class="via-esp" role="status">Comparando com a resposta correta...</p>';
 if(e.estado==='aguardando')return '<div class="via-esp" role="status"><span class="chip warn">Aguardando a rede</span><p class="src">Sua fala está guardada neste aparelho. Comparo sozinho quando a rede voltar e deixo o resultado no Histórico.</p><p class="src">“'+esc(e.texto)+'”</p></div>';
 if(e.estado==='pronto'&&e.av){
  var a=e.av,v=VER[a.veredito]||['Avaliada',''];
  return '<div class="via-res v-'+esc(a.veredito)+'" role="region" aria-label="Comparação com a resposta correta"><div class="via-res-h"><span class="chip '+v[1]+'">'+v[0]+'</span><b class="via-pct">'+a.proximidade+'<small>/100</small></b></div>'+
   '<div class="bar" role="img" aria-label="Proximidade '+a.proximidade+' de 100"><i style="width:'+a.proximidade+'%"></i></div>'+
   '<p class="via-com">'+esc(a.comentario)+'</p>'+(a.outras_palavras?'<p><span class="chip teal">Conteúdo certo, dito com outras palavras</span></p>':'')+
   listaHtml('Você acertou',a.acertos,'ok')+listaHtml('Faltou',a.faltou,'warn')+listaHtml('Contradiz o cartão',a.erros,'bad')+
   '<p class="src">O que você disse: “'+esc(e.texto)+'”</p>'+
   '<p class="src">Sugestão da IA: <b>'+NOTAS[a.nota_sugerida]+'</b>. Está destacada nos botões abaixo, a escolha é sua.</p>'+
   '<div class="reg-a"><button type="button" class="btn ghost" data-via="refazer" data-k="'+esc(e.k)+'">Falar de novo</button></div></div>';
 }
 var tem=!!e.texto.trim();
 return micBtn(e.k,'Falar minha resposta')+campo(e,e.aberto||tem,'O que você disse aparece aqui. Corrija se precisar.')+
  '<div class="via-comp" data-via-comp2="'+esc(e.k)+'"'+((e.aberto||tem)?'':' hidden')+'><div class="reg-a"><button type="button" class="btn primary" data-via="comparar" data-k="'+esc(e.k)+'"'+(tem?'':' disabled')+'>'+(e.estado==='falhou'?'Tentar de novo':'Comparar com a resposta')+'</button></div>'+
  (e.erro?'<p class="via-erro" role="alert">'+esc(e.erro)+'</p>':'')+'<p class="src">Confira o texto antes de comparar. Você pode corrigir o que a transcrição errou.</p></div>';
}
function trocaHtml(e,t,i){
 var s=t.sugestao,sug='';
 if(s)sug='<div class="via-sug"><p class="lbl">Sugestão de cartão</p><p><b>'+esc(s.frente)+'</b></p><p>'+esc(s.verso)+'</p>'+
  (s.decisao==='criado'?'<span class="chip ok">Cartão criado</span>':s.decisao==='nao'?'<span class="chip mute">Não criado</span>':'<div class="reg-a"><button type="button" class="btn" data-via="duv-cartao" data-k="'+esc(e.k)+'" data-i="'+i+'">Criar este cartão</button><button type="button" class="btn ghost" data-via="duv-nao" data-k="'+esc(e.k)+'" data-i="'+i+'">Agora não</button></div>')+'</div>';
 return '<div class="via-troca"><p class="via-eu"><span class="lbl">Você perguntou</span>'+esc(t.duvida)+'</p><div class="via-ia"><span class="lbl">Resposta</span><div class="via-txt">'+paras(t.resposta)+'</div>'+
  '<p>'+(t.base_no_material?'<span class="chip ok">Com base no seu material</span>':'<span class="chip warn">Fora do seu material, conferir na fonte</span>')+'</p>'+
  (t.trecho_citado?'<blockquote class="via-cit">“'+esc(t.trecho_citado)+'”</blockquote>':'')+sug+'</div></div>';
}
function duvHtml(e){
 if(!e.aberto)return '<button type="button" class="btn ghost via-duv-b" data-via="duv-abrir" data-k="'+esc(e.k)+'" aria-expanded="false">'+SVG+'<span>Tirar dúvida</span></button>';
 var troc=e.trocas.map(function(t,i){return trocaHtml(e,t,i)}).join('');
 var tem=!!e.texto.trim(),corpo;
 if(e.estado==='enviando')corpo='<p class="via-esp" role="status">Pensando na resposta...</p>';
 else if(e.estado==='aguardando')corpo='<div class="via-esp" role="status"><span class="chip warn">Aguardando a rede</span><p class="src">Sua dúvida está guardada. Respondo quando a rede voltar e deixo no Histórico.</p><p class="src">“'+esc(e.texto)+'”</p></div>';
 else if(e.trocas.length>=MAX_TROCAS)corpo='<p class="src">Esta conversa chegou a '+MAX_TROCAS+' perguntas. Para outro assunto, comece uma nova.</p><div class="reg-a"><button type="button" class="btn" data-via="duv-reiniciar" data-k="'+esc(e.k)+'">Nova conversa</button></div>';
 else corpo='<p class="lbl">'+(e.trocas.length?'Outra pergunta sobre o mesmo assunto':'Qual é a sua dúvida?')+'</p>'+micBtn(e.k,'Falar minha dúvida')+campo(e,true,'Fale ou escreva a sua dúvida. Corrija a transcrição se precisar.')+
  '<div class="reg-a"><button type="button" class="btn primary" data-via="duv-enviar" data-k="'+esc(e.k)+'"'+(tem?'':' disabled')+'>Enviar dúvida</button></div>'+(e.erro?'<p class="via-erro" role="alert">'+esc(e.erro)+'</p>':'');
 return '<div class="via-duv"><div class="via-duv-h"><b>Tirar dúvida</b><button type="button" class="btn ghost" data-via="duv-fechar" data-k="'+esc(e.k)+'">Fechar</button></div>'+troc+corpo+'</div>';
}
function painel(e){
 var aberto=e.tipo==='resposta'?(e.aberto||!!e.texto||e.estado!=='vazio'):e.aberto;
 return '<div class="via-p via-'+(e.tipo==='resposta'?'resp':'duv')+(aberto?' aberto':'')+'" data-via-painel="'+esc(e.k)+'">'+(e.tipo==='resposta'?respHtml(e):duvHtml(e))+'</div>';
}
function pintar(k){
 var e=EST[k],n=document.querySelector('[data-via-painel="'+k+'"]');if(!e||!n)return;
 var h=e.tipo==='resposta'?respHtml(e):duvHtml(e);
 n.innerHTML=h;
 var aberto=e.tipo==='resposta'?(e.aberto||!!e.texto||e.estado!=='vazio'):e.aberto;
 n.classList.toggle('aberto',aberto);
 marcarSugestao();atualizarVoz();
}
function cartaoHtml(c){
 if(!c||!c.id)return '';
 ligar();
 return '<div class="via" data-via-cartao="'+esc(c.id)+'">'+painel(respEst(c))+painel(duvEst(c,'cartao'))+'</div>';
}
// ctx: {id, enunciado, alternativas:[], correta, marcada?, porques:[], fonte?, topico_id?, disciplina?, topico?}; tipo é 'questao'.
function duvidaHtml(c){
 if(!c||!c.id)return '';
 ligar();
 return '<div class="via" data-via-questao="'+esc(c.id)+'">'+painel(duvEst(c,c.tipo==='cartao'?'cartao':'questao'))+'</div>';
}

/* ---------- Sugestão da nota no cartão ---------- */
function notaSugerida(id){var e=EST[keyResp(id)];return e&&e.estado==='pronto'&&e.av?e.av.nota_sugerida:null}
function marcarSugestao(){
 var ps=document.querySelectorAll('.via-resp[data-via-painel]');
 var bs=document.querySelectorAll('.rate [data-r]');if(!ps.length||!bs.length)return;
 var e=EST[ps[0].getAttribute('data-via-painel')],n=e&&e.estado==='pronto'&&e.av?e.av.nota_sugerida:null;
 for(var i=0;i<bs.length;i++)bs[i].classList.toggle('sug',n!==null&&+bs[i].dataset.r===n);
}

/* ---------- Chamada ao servidor ---------- */
function chamar(corpo){
 return fetch('/api/duvida',{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify(corpo)}).then(function(r){
  return r.json().catch(function(){return {ok:false,erro:'resposta_invalida',mensagem:'Resposta inválida do servidor.'}}).then(function(j){j=j||{};j.status=r.status;return j});
 },function(){return {rede:true}});
}
function corpoDe(t){
 return obterFonte(t.alvo).then(function(f){
  if(t.tipo==='resposta')return {acao:'comparar',frente:t.alvo.frente,verso:t.alvo.verso,resposta_falada:t.texto,fonte:f||undefined,topico:t.alvo.topico||undefined};
  return {acao:'duvida',contexto:ctxDe(t.alvo),fonte:f||undefined,duvida:t.texto,historico:t.historico||[]};
 });
}
function msgErro(j){
 if(j.status===401)return 'O código de acesso expirou neste aparelho. Entre de novo em Ajustes.';
 return j.mensagem||'Não consegui falar com a IA agora. Tente de novo.';
}

/* ---------- Registro ---------- */
function eventoFalada(e,t){
 var a=t.alvo;
 return {id:t.id,cartao_id:a.id,topico_id:a.topico_id||null,frente:a.frente,verso:a.verso,fonte:a.fonte||null,transcricao:t.texto,origem:t.origem,editada:!!t.editada,auto:!!t.auto,
  avaliacao:e.av,nota_sugerida:e.av.nota_sugerida,nota_final:e.notaFinal||null,modelo:e.modelo||null,reserva:!!e.reserva,em:t.em};
}
function eventoDuvida(e){
 var a=e.alvo,c=ctxDe(a);
 return {id:e.conv,tipo:a.tipo,alvo_id:a.id,topico_id:a.topico_id||null,contexto:c,fonte:a.fonte||null,em:e.trocas.length?e.trocas[0].em:agora(),
  trocas:e.trocas.map(function(t){return {duvida:t.duvida,origem:t.origem,resposta:t.resposta,base_no_material:t.base_no_material,trecho_citado:t.trecho_citado||null,
   sugestao_de_cartao:t.sugestao?{frente:t.sugestao.frente,verso:t.sugestao.verso,decisao:t.sugestao.decisao||null}:null,modelo:t.modelo||null,reserva:!!t.reserva,auto:!!t.auto,em:t.em}})};
}

/* ---------- Execução de uma tarefa (resposta falada ou dúvida) ---------- */
// Devolve 'ok', 'rede' ou 'erro'. Atualiza o estado em memória e o registro; quem chama cuida da fila e do painel.
function executar(t){
 return corpoDe(t).then(chamar).then(function(j){
  if(j.rede)return 'rede';
  var k=t.key;
  if(!j.ok){t.erro=msgErro(j);t.status=j.status||0;return 'erro'}
  if(t.tipo==='resposta'){
   var e=EST[k]||novoEst(k,'resposta',t.alvo);
   e.av=j.avaliacao;e.modelo=j.modelo;e.reserva=!!j.reserva;e.tid=t.id;e.texto=t.texto;e.origem=t.origem;e.estado='pronto';e.erro='';e.notaFinal=null;e.base='';
   emitir('resposta_falada',eventoFalada(e,t));
  }else{
   var d=EST[k]||novoEst(k,'duvida',t.alvo);
   if(!d.conv)d.conv=t.conv||DB.uuid();
   var s=j.sugestao_de_cartao;
   d.trocas.push({duvida:t.texto,origem:t.origem,resposta:j.resposta,base_no_material:!!j.base_no_material,trecho_citado:j.trecho_citado||null,
    sugestao:s?{frente:s.frente,verso:s.verso,decisao:null}:null,modelo:j.modelo,reserva:!!j.reserva,auto:!!t.auto,em:t.em});
   d.aberto=true;d.estado='vazio';d.erro='';d.texto='';d.origem=null;d.base='';
   emitir('duvida_tirada',eventoDuvida(d));
  }
  return 'ok';
 });
}
function nova(tipo,e,texto,auto,origem,editada){
 var t={id:DB.uuid(),tipo:tipo,key:e.k,alvo:e.alvo,texto:texto,origem:origem,editada:!!editada,auto:!!auto,em:agora(),tentativas:0};
 if(tipo==='duvida'){
  if(!e.conv)e.conv=DB.uuid();t.conv=e.conv;
  t.historico=e.trocas.slice(-MAX_TROCAS).map(function(x){return {duvida:x.duvida,resposta:x.resposta}});
 }
 return t;
}
function origemDe(id,e){return (window.VOZ&&VOZ.origem(id))||e.origem||'digitado'}

function enviar(k){
 var e=EST[k];if(!e||e.estado==='enviando')return;
 var id=fid(k),ta=el(id),texto=(ta?ta.value:e.texto).trim();if(!texto)return;
 if(window.VOZ){var s=VOZ.estado().sessao;if(s&&s.id===id)VOZ.parar()}
 var origem=origemDe(id,e),editada=!!e.base&&texto!==e.base;
 e.texto=texto;e.erro='';e.estado='enviando';pintar(k);
 var t=nova(e.tipo,e,texto,false,origem,editada);
 executar(t).then(function(r){
  if(window.VOZ)VOZ.limpar(id);
  if(r==='ok'){pintar(k);return}
  if(r==='rede'){e.estado='aguardando';FILA.push(t);salvarFila();pintar(k);return}
  e.estado='falhou';e.erro=t.erro;pintar(k);
 });
}

/* ---------- Fila de tarefas que esperam a rede (persistida) ---------- */
function salvarFila(){atualizarVoz();return DB.set('via_fila',FILA.slice()).catch(function(){})}
function salvarParciais(){return DB.set('via_parciais',PARC).catch(function(){})}
function descricao(t){return t.tipo==='resposta'?'resposta falada do cartão':(t.alvo.tipo==='cartao'?'dúvida sobre um cartão':'dúvida sobre uma questão')}
function aviso(t){
 var e=EST[t.key];
 if(t.tipo==='resposta'&&e&&e.av)toast('Resposta falada comparada: '+(VER[e.av.veredito]||['Avaliada'])[0].toLowerCase()+', '+e.av.proximidade+' de 100. Veja no Histórico.');
 else if(t.tipo==='duvida')toast('Sua dúvida foi respondida. Veja no Histórico.');
}
function processarFila(){
 if(ST.proc||!ST.pronto||!FILA.length||navigator.onLine===false||!token())return Promise.resolve();
 ST.proc=true;
 var lista=FILA.filter(function(t){return !t.parou}),parar=false;
 return lista.reduce(function(p,t){
  return p.then(function(){
   if(parar)return;
   var e=EST[t.key];if(e&&e.estado!=='pronto'&&t.tipo==='resposta')e.estado='enviando';
   return executar(t).then(function(r){
    if(r==='rede'){parar=true;if(e&&t.tipo==='resposta')e.estado='aguardando';return}
    if(r==='ok'){FILA=FILA.filter(function(x){return x.id!==t.id});if(t.auto||!document.querySelector('[data-via-painel="'+t.key+'"]'))aviso(t);return}
    t.tentativas=(t.tentativas||0)+1;
    if(t.status===401||t.tentativas>=TENT_AUTO)t.parou=true;
    if(e&&t.tipo==='resposta'){e.estado='falhou';e.erro=t.erro}
    if(t.status===401)parar=true;
   });
  });
 },Promise.resolve()).then(function(){return salvarFila()}).then(function(){
  Object.keys(EST).forEach(pintar);
 }).catch(function(){}).then(function(){ST.proc=false});
}

/* ---------- Chegada de uma transcrição (vem do VOZ, áudio gravado) ---------- */
function finalizar(via,txt,r){
 var k=via.key,a=via.alvo;if(!k||!a)return;
 var tipo=via.tipo==='resposta'?'resposta':'duvida',id=fid(k);
 var e=EST[k]||novoEst(k,tipo,a);
 var visivel=!!el(id)&&Date.now()-Date.parse(r.em||agora())<RECENTE_MS&&navigator.onLine!==false;
 if(!txt){
  if(visivel){e.erro='Não consegui entender o áudio. Tente falar de novo ou digite.';pintar(k)}
  else toast('Não consegui entender o áudio da sua '+(tipo==='resposta'?'resposta falada':'dúvida')+'.');
  return;
 }
 if(visivel){
  // Quem gravou ainda está na tela: mostra a transcrição para conferir antes de enviar.
  e.texto=txt;e.base=txt;e.origem='audio_transcrito';e.aberto=true;e.erro='';
  if(e.estado!=='pronto')e.estado='conferir';
  pintar(k);return;
 }
 // Gravou sem rede ou saiu da tela: compara sozinho e deixa no Histórico.
 var t=nova(tipo,e,txt,true,'audio_transcrito',false);
 t.em=r.em||t.em;
 e.estado=tipo==='resposta'?'aguardando':e.estado;
 if(tipo==='duvida')e.aberto=true;
 FILA.push(t);
 return salvarFila().then(function(){pintar(k);return processarFila()});
}
function recebeu(r,texto){
 var via=r.via||{},g=r.grupo||r.id;
 var p=PARC[g]||(PARC[g]={via:via,partes:{},em:r.em});
 p.partes[r.seq||0]=texto;
 return salvarParciais().then(function(){
  var lista=(window.VOZ&&VOZ.estado().lista)||[];
  var faltam=lista.some(function(a){return a.grupo===g&&a.id!==r.id&&(a.estado==='pendente'||a.estado==='transcrevendo'||a.estado==='gravando')});
  if(faltam)return;
  delete PARC[g];
  var txt=Object.keys(p.partes).sort(function(x,y){return x-y}).map(function(i){return p.partes[i]}).join(' ').trim();
  return salvarParciais().then(function(){return finalizar(p.via,txt,r)});
 });
}

/* ---------- Cartão sugerido pela dúvida ---------- */
function criarCartao(k,i){
 var e=EST[k],t=e&&e.trocas[i],s=t&&t.sugestao;if(!s||s.decisao||!window.SRS)return;
 var a=e.alvo,tp=a.topico_id&&window.CONT?CONT.topico(a.topico_id):null,ds=tp&&CONT.disciplina(tp.disciplina_id);
 var f=t.trecho_citado&&a.fonte?{arquivo:a.fonte.arquivo,pagina:a.fonte.pagina,citacao:t.trecho_citado}:(a.fonte&&a.fonte.citacao?{arquivo:a.fonte.arquivo,pagina:a.fonte.pagina,citacao:a.fonte.citacao}:undefined);
 var id=DB.uuid();
 SRS.adicionar({id:id,disciplina:a.disciplina||(ds?ds.nome:'Sem disciplina'),topico:a.topico||(tp?tp.nome:null),topico_id:a.topico_id||undefined,frente:s.frente,verso:s.verso,fonte:f}).then(function(){
  s.decisao='criado';
  emitir('cartao_criado',{id:id,topico_id:a.topico_id||null,origem:'duvida'});
  emitir('duvida_tirada',eventoDuvida(e));
  pintar(k);toast('Cartão criado');
 });
}
function recusarCartao(k,i){
 var e=EST[k],s=e&&e.trocas[i]&&e.trocas[i].sugestao;if(!s||s.decisao)return;
 s.decisao='nao';emitir('duvida_tirada',eventoDuvida(e));pintar(k);
}

/* ---------- Avaliação final do cartão (chamada pelo app) ---------- */
function aoAvaliar(cartaoId,nota){
 var e=EST[keyResp(cartaoId)];
 if(!e||e.estado!=='pronto'||!e.tid||e.notaFinal)return;
 e.notaFinal=nota;
 emitir('resposta_falada',eventoFalada(e,{id:e.tid,alvo:e.alvo,texto:e.texto,origem:e.origem,editada:false,auto:false,em:agora()}));
}

/* ---------- Ajustes ---------- */
function linhaAjustes(lista){
 var aud=(lista||[]).filter(function(a){return a.via&&(a.estado==='pendente'||a.estado==='transcrevendo'||a.estado==='gravando')}).length;
 var espera=FILA.filter(function(t){return !t.parou}),parou=FILA.filter(function(t){return t.parou});
 var ls=[];
 if(aud)ls.push(aud+(aud===1?' áudio de resposta falada ou dúvida aguardando transcrição':' áudios de resposta falada ou dúvida aguardando transcrição'));
 if(espera.length)ls.push(espera.length+(espera.length===1?' comparação ou dúvida aguardando a rede':' comparações ou dúvidas aguardando a rede'));
 var h='<div class="row"><div><b>Respostas faladas e dúvidas</b><div class="muted" style="font-size:13px" id="via-pend" data-n="'+(aud+espera.length+parou.length)+'">'+(ls.length?esc(ls.join(', '))+'. O resultado vai para o Histórico.':'Nenhuma comparação ou dúvida pendente.')+'</div></div></div>';
 parou.forEach(function(t){h+='<div class="row"><div><b>Falha em '+esc(descricao(t))+'</b><div class="muted" style="font-size:13px">'+esc(t.erro||'Não foi possível concluir.')+' Sua fala está guardada como texto.</div></div><div class="reg-a"><button class="btn" type="button" data-via="fila-tentar" data-id="'+esc(t.id)+'">Tentar de novo</button><button class="btn ghost" type="button" data-via="fila-descartar" data-id="'+esc(t.id)+'">Descartar</button></div></div>'});
 return h;
}

/* ---------- Cliques e digitação (delegados, ligados uma vez) ---------- */
function onClick(ev){
 var b=ev.target.closest&&ev.target.closest('[data-via]');if(!b)return;
 ev.stopPropagation();
 var a=b.dataset.via,k=b.dataset.k,e=k&&EST[k];
 if(a==='mic'&&e){
  var id=fid(k);e.aberto=true;
  var c=document.querySelector('[data-via-comp="'+k+'"]'),c2=document.querySelector('[data-via-comp2="'+k+'"]');
  if(c)c.hidden=false;if(c2)c2.hidden=false;
  var p=document.querySelector('[data-via-painel="'+k+'"]');if(p)p.classList.add('aberto');
  if(window.VOZ){VOZ.extra(id,{tipo:e.tipo,key:k,alvo:e.alvo,em:agora()});VOZ.alternar(id)}
  return;
 }
 if(a==='comparar'||a==='duv-enviar'){enviar(k);return}
 if(a==='refazer'&&e){e.estado='vazio';e.texto='';e.av=null;e.tid=null;e.origem=null;e.base='';e.erro='';e.aberto=false;e.notaFinal=null;if(window.VOZ)VOZ.limpar(fid(k));pintar(k);return}
 if(a==='duv-abrir'&&e){e.aberto=true;pintar(k);return}
 if(a==='duv-fechar'&&e){e.aberto=false;if(window.VOZ)VOZ.parar();pintar(k);return}
 if(a==='duv-reiniciar'&&e){e.trocas=[];e.conv=null;e.texto='';e.erro='';e.estado='vazio';pintar(k);return}
 if(a==='duv-cartao'){criarCartao(k,+b.dataset.i);return}
 if(a==='duv-nao'){recusarCartao(k,+b.dataset.i);return}
 if(a==='fila-tentar'){var t=FILA.filter(function(x){return x.id===b.dataset.id})[0];if(t){t.parou=false;t.tentativas=0;t.erro='';salvarFila().then(processarFila)}return}
 if(a==='fila-descartar'){FILA=FILA.filter(function(x){return x.id!==b.dataset.id});salvarFila();return}
}
function onInput(ev){
 var t=ev.target,k=t&&t.id&&CAMPO[t.id];if(!k)return;
 var e=EST[k];if(!e)return;
 e.texto=t.value;
 if(!ev.isTrusted)e.base=t.value;
 var tem=!!t.value.trim(),bs=document.querySelectorAll('[data-via="comparar"][data-k="'+k+'"],[data-via="duv-enviar"][data-k="'+k+'"]');
 for(var i=0;i<bs.length;i++)bs[i].disabled=!tem;
 var c2=document.querySelector('[data-via-comp2="'+k+'"]');if(c2&&tem)c2.hidden=false;
}
function ligar(){
 if(ST.ligado)return;ST.ligado=true;
 document.addEventListener('click',onClick,true);
 document.addEventListener('input',onInput);
 window.addEventListener('online',function(){processarFila()});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)processarFila()});
 setInterval(function(){if(FILA.some(function(t){return !t.parou}))processarFila()},RETRY_MS);
}
function iniciar(){
 return DB.pronto.then(function(){return Promise.all([DB.get('via_fila'),DB.get('via_parciais')])}).then(function(r){
  FILA=Array.isArray(r[0])?r[0]:[];PARC=r[1]&&typeof r[1]==='object'?r[1]:{};
  FILA.forEach(function(t){if(t.tipo==='resposta'){var e=novoEst(t.key,'resposta',t.alvo);if(e.estado==='vazio'){e.estado='aguardando';e.texto=t.texto}}});
  ST.pronto=true;atualizarVoz();return processarFila();
 }).catch(function(){ST.pronto=true});
}

ligar();
window.VIA={cartaoHtml:cartaoHtml,duvidaHtml:duvidaHtml,ligar:ligar,recebeu:recebeu,aoAvaliar:aoAvaliar,notaSugerida:notaSugerida,linhaAjustes:linhaAjustes,
 processar:processarFila,estado:function(){return {est:EST,fila:FILA.slice(),parciais:PARC}},config:{maxTrocas:MAX_TROCAS},pronto:iniciar()};
})();
