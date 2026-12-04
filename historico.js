/* Histórico: tudo o que foi respondido e produzido, para navegar depois (missões por dia, V ou F, simulado,
   cartões, erros, redações e versões melhoradas). Local primeiro: cada evento é espelhado no IndexedDB
   (store "historico") assim que nasce; com rede, o que falta vem do servidor (api/historico.js). */
(function(){
'use strict';
var TIPOS=['missao_salva','missao_concluida','vf_resposta','sim_resposta','questao_respondida','cartao_avaliado','cartao_criado','cartao_sugerido','cartao_descartado','erro_registrado','erro_classificado','dia_descanso','dia_concluido','releitura_concluida','redacao_proposta','redacao_avaliada','redacao_melhorada','resposta_falada','duvida_tirada','aula_concluida'];
var MIS_TIPOS={vf_resposta:1,sim_resposta:1,questao_respondida:1,cartao_avaliado:1,etapa_concluida:1,missao_concluida:1,erro_registrado:1,aula_concluida:1};
/* Pegadinhas do banco de questões (as mesmas de api/_lib/ia/estilo.js) mais as dos registros antigos de V ou F. */
var TRUQUES={absoluta:'Palavra absoluta',vizinho:'Conceito vizinho',quem:'Trocou quem faz',inverteu:'Inverteu requisito ou relação',numero:'Trocou prazo ou número',nao_responde:'Verdadeira, mas não responde',sigla:'Sigla ou versão trocada',generaliza:'Generalização indevida',excecao:'Exceção esquecida',norma:'Contrariou a norma ou o padrão'};
var CAIXAS={nao_sabia:'Não sabia',li_errado:'Li errado',banca:'A banca enganou'};
var MODOS={redacao:'Redação',tecnica:'Discursiva técnica'};
var UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

var H={ev:{},meus:{},pronto:false,modelo:null,sug:{},dec:{},rede:'',buscando:false,kick:false,legado:false,mudou:false};
var V={aba:'dias',sel:null,ftipo:'todos',fdisc:'',ftop:'',rtipo:'todos',msub:'mapa',rsub:'',vers:'',vmodo:''};
var T={t0:Date.now(),pre:null};

function esc(s){return String(s===null||s===undefined?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function p2(n){return (n<10?'0':'')+n}
function diaDe(ts){var d=new Date(ts);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function hojeStr(){return diaDe(Date.now())}
function tituloDia(k){
 var a=k.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]),t=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
 return k===hojeStr()?'Hoje, '+t:t;
}
function hora(ts){return new Date(ts).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function dataCurta(ts){var d=new Date(ts);return p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()}
function fmt(n){return String(Math.round(+n*10)/10).replace('.',',')}
function tempoTxt(ms){if(ms===null||ms===undefined||isNaN(ms))return '';var s=Math.round(ms/1000);return s<60?s+' s':Math.floor(s/60)+' min '+p2(s%60)+' s'}
function ehNum(n){return typeof n==='number'&&isFinite(n)}
function plural(n,u,p){return n+' '+(n===1?u:p)}
function app(){return window.APP||{}}
function rerender(keep){var a=app();if(a.render&&a.rota&&a.rota()==='historico')a.render(!!keep)}
function token(){try{return localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function clone(o){try{return JSON.parse(JSON.stringify(o))}catch(e){return o}}

/* ---------- Eventos guardados ---------- */
function add(e){
 if(!e||!e.id||TIPOS.indexOf(e.tipo)<0)return false;
 var novo=!H.ev[e.id];
 H.ev[e.id]={id:e.id,tipo:e.tipo,ts:e.ts,payload:e.payload||{}};
 var p=e.payload||{};
 if(e.tipo==='cartao_sugerido'&&p.id)H.sug[p.id]=p;
 if((e.tipo==='cartao_criado'||e.tipo==='cartao_descartado')&&p.id)H.dec[p.id]=1;
 if(novo){H.modelo=null;H.mudou=true}
 return novo;
}
function guardar(lista){
 var l=lista.filter(function(e){return TIPOS.indexOf(e.tipo)>=0}).map(function(e){return {id:e.id,tipo:e.tipo,ts:e.ts,payload:clone(e.payload)}});
 if(!l.length)return Promise.resolve();
 l.forEach(add);
 return DB.col('historico').putVarios(l).catch(function(){});
}
if(window.DB){
 DB.onEvento(function(es){guardar(es).then(function(){rerender(true)})});
 DB.pronto.then(function(){return Promise.all([DB.col('historico').todos(),DB.get('hist_meus')])}).then(function(r){r[0].forEach(add);(r[1]||[]).forEach(function(i){H.meus[i]=1});H.pronto=true;H.mudou=false;rerender(true)}).catch(function(){H.pronto=true});
}

/* ---------- Modelo: junta os eventos em missões, respostas, erros e redações ---------- */
function modelo(){
 if(H.modelo)return H.modelo;
 var evs=Object.keys(H.ev).map(function(k){return H.ev[k]}).sort(function(a,b){return a.ts<b.ts?-1:(a.ts>b.ts?1:(a.id<b.id?-1:1))});
 var M={missoes:{},resp:[],erros:{},red:{},cartoes:[],descansos:{},unid:{},rels:{},criados:{},faladas:{},duvidas:{},aulas:{}},ult={};
 function R(id){return M.red[id]||(M.red[id]={id:id,prop:null,aval:null,vers:{},ts:null})}
 evs.forEach(function(e){
  var p=e.payload||{};
  switch(e.tipo){
   case 'missao_salva':if(p.id){var a=M.missoes[p.id];M.missoes[p.id]=Object.assign({},p,{ts:e.ts,iniciada_em:p.iniciada_em||(a&&a.iniciada_em)||null})}break;
   case 'vf_resposta':case 'sim_resposta':{
    var tipo=e.tipo==='vf_resposta'?'vf':'sim',k=(p.missao_id?p.missao_id+':'+tipo+':'+p.i:e.id);
    ult[k]={e:e,p:p,tipo:tipo};break}
   case 'questao_respondida':ult[e.id]={e:e,p:p,tipo:'q'};break;
   case 'cartao_avaliado':M.cartoes.push({e:e,p:p});break;
   case 'erro_registrado':if(p.id)M.erros[p.id]=Object.assign({},p,{ts:e.ts});break;
   case 'erro_classificado':if(p.id&&M.erros[p.id]){var x=M.erros[p.id];x.caixa=p.caixa||null;x.truque=p.truque||null;if(typeof p.resolvido==='boolean')x.resolvido=p.resolvido}break;
   case 'dia_descanso':if(p.dia){if(p.desfeito)delete M.descansos[p.dia];else M.descansos[p.dia]=1}break;
   case 'dia_concluido':if(p.dia)M.unid[p.dia]=p;break;
   case 'releitura_concluida':if(p.dia)(M.rels[p.dia]=M.rels[p.dia]||[]).push(p);break;
   case 'cartao_criado':if(p.id)M.criados[p.id]=Object.assign({},p,{ts:e.ts});break;
   case 'resposta_falada':if(p.id){var f0=M.faladas[p.id];M.faladas[p.id]=Object.assign({},f0||{},p,{ts:f0?f0.ts:e.ts,nota_final:p.nota_final||(f0&&f0.nota_final)||null})}break;
   case 'aula_concluida':M.aulas[p.missao_id||e.id]=Object.assign({},p,{ts:e.ts});break;
   case 'duvida_tirada':if(p.id){var d0=M.duvidas[p.id];M.duvidas[p.id]=Object.assign({},p,{ts:d0?d0.ts:e.ts})}break;
   case 'redacao_proposta':if(p.id){var r=R(p.id);r.prop=p;r.ts=r.ts||e.ts}break;
   case 'redacao_avaliada':if(p.id){var r2=R(p.id);r2.aval=p;r2.ts=r2.ts||e.ts}break;
   case 'redacao_melhorada':if(p.id&&p.redacao_id){R(p.redacao_id).vers[p.id]=Object.assign({},p,{ts:e.ts})}break;
  }
 });
 M.resp=Object.keys(ult).map(function(k){return ult[k]}).sort(function(a,b){return a.e.ts<b.e.ts?-1:1});
 H.modelo=M;return M;
}

/* ---------- Nomes de disciplina e tópico ---------- */
function infoTop(tid,m){
 var t=tid&&window.CONT&&CONT.topico(tid),d=t&&CONT.disciplina(t.disciplina_id);
 return {disc:d?d.nome:(m&&m.disciplina)||'',top:t?t.nome:(m&&m.topico)||''};
}

/* ---------- Captura de tempo e explicação digitada (antes do app tratar o clique) ---------- */
document.addEventListener('click',function(ev){
 var t=ev.target.closest&&ev.target.closest('button');if(!t)return;
 var agora=Date.now();
 if(t.dataset.o!==undefined){var w=document.getElementById('why');T.pre={at:agora,tempo:agora-T.t0,porque:w?String(w.value||'').trim():'',voz:(w&&window.VOZ)?VOZ.origem('why'):null}}
 else if(t.dataset.r){T.pre={at:agora,tempo:agora-T.t0,porque:''};T.t0=agora}
 else if(t.id==='next'){T.t0=agora}
},true);
window.addEventListener('hashchange',function(){T.t0=Date.now();H.kick=false});

/* ---------- Conteúdo completo nos eventos que o app já emite ---------- */
function missaoId(S){var m=S&&S.miss;if(!m)return null;if(!m.id)m.id=DB.uuid();return m.id}
function hojeIso(){return hojeStr()}
function enriquecer(tipo,p,S){
 try{
  var o=Object.assign({},p),m=S&&S.miss,pre=(T.pre&&Date.now()-T.pre.at<5000)?T.pre:null,q,i;
  if(m&&MIS_TIPOS[tipo]){o.missao_id=missaoId(S);if(m.tid&&!o.topico_id)o.topico_id=m.tid}
  if(tipo==='vf_resposta'){
   q=(m&&m.vf&&m.vf[p.i])||{};
   o.afirmacao=q.afirmacao||null;o.gabarito=typeof q.gabarito==='boolean'?q.gabarito:null;
   o.marcou=o.gabarito===null?null:(p.ok?o.gabarito:!o.gabarito);
   o.comentario=q.comentario||null;o.truque=q.truque||null;o.fonte=q.fonte||null;
   if(q.origem==='calculo'){o.origem='calculo';o.familia=q.familia||null;o.semente=ehNum(q.semente)?q.semente:null;o.resolucao=q.resolucao||null}
   if(pre){o.tempo_ms=pre.tempo;if(pre.porque){o.porque=pre.porque;if(pre.voz){o.voz=true;o.voz_origem=pre.voz}}}
  }else if(tipo==='sim_resposta'){
   q=(m&&m.sim&&m.sim[p.i])||{};i=p.k;
   o.enunciado=q.enunciado||null;o.alternativas=q.alternativas||null;o.correta=ehNum(q.correta)?q.correta:null;o.porques=q.porques||null;o.fonte=q.fonte||null;
   if(q.origem==='calculo'){o.origem='calculo';o.familia=q.familia||null;o.semente=ehNum(q.semente)?q.semente:null;o.resolucao=q.resolucao||null}
   o.marcada_texto=q.alternativas&&q.alternativas[i]!==undefined?'ABCDE'[i]+') '+q.alternativas[i]:null;
   o.correta_texto=q.alternativas&&ehNum(q.correta)?'ABCDE'[q.correta]+') '+q.alternativas[q.correta]:null;
   if(pre)o.tempo_ms=pre.tempo;
  }else if(tipo==='questao_respondida'){
   if(pre){o.tempo_ms=pre.tempo;if(pre.porque){o.porque=pre.porque;if(pre.voz){o.voz=true;o.voz_origem=pre.voz}}}
  }else if(tipo==='cartao_avaliado'){
   var c=window.SRS&&p.cartao&&SRS.get(p.cartao.id);
   if(c){if(c.topico_id)o.topico_id=c.topico_id;if(c.fonte)o.fonte=c.fonte}
   if(pre)o.tempo_ms=pre.tempo;
  }else if(tipo==='cartao_criado'){
   var k=window.SRS&&SRS.get(p.id),sg=H.sug[p.id];
   if(k){o.disciplina=k.disciplina;o.topico=k.topico;o.frente=k.frente;o.verso=k.verso;o.fsrs=k.fsrs;o.fonte=k.fonte||null;if(k.topico_id)o.topico_id=k.topico_id}
   if(sg){o.frente_original=sg.frente;o.verso_original=sg.verso;o.editado=!!(k&&(k.frente!==sg.frente||k.verso!==sg.verso))}
  }else if(tipo==='erro_registrado'){
   if(p.topico&&!o.topico_id)o.topico_id=p.topico;
  }else if(tipo==='missao_concluida'){
   o.dia=hojeIso();
  }
  if(pre&&(tipo==='vf_resposta'||tipo==='sim_resposta'||tipo==='questao_respondida'||tipo==='cartao_avaliado'))T.pre=null;
  return o;
 }catch(e){return p}
}

/* ---------- Observador do estado: missão preparada e concluída, sugestões de cartão ---------- */
function observar(S){
 if(!S||!S.diaMissao||!H.pronto)return;
 var agora=new Date().toISOString(),m=S.miss;
 if(m&&m.mapa&&m.q&&m.q.length){
  if(!m.id)m.id=DB.uuid();
  if(!m.preparada_em)m.preparada_em=agora;
  if(S.started&&!m.iniciada_em)m.iniciada_em=agora;
  if(m.concluida&&!m.concluida_em)m.concluida_em=agora;
  var sig=[m.id,m.concluida?1:0,m.iniciada_em?1:0].join('|');
  if(m.h_sig!==sig){
   m.h_sig=sig;
   SYNC.registrar('missao_salva',{id:m.id,topico_id:m.tid,disciplina:m.dn,topico:m.tn,parte:m.j+1,total:m.n,fase:m.fase||null,rodada:m.rodada||0,
    modelo_mapa:m.modelo_mapa||null,modelo_questoes:m.modelo_q||null,mapa:m.mapa,q:m.q,resultado:resultado(S,m),
    preparada_em:m.preparada_em,iniciada_em:m.iniciada_em||null,concluida:!!m.concluida,concluida_em:m.concluida_em||null});
  }
 }
 // Sugestões de cartão: o que a IA sugeriu e o que foi decidido (aprovada ou descartada).
 (S.pend||[]).forEach(function(p){
  if(!p||!p.id||H.sug[p.id])return;
  H.sug[p.id]={id:p.id};H.meus[p.id]=1;DB.set('hist_meus',Object.keys(H.meus).slice(-500));
  SYNC.registrar('cartao_sugerido',{id:p.id,topico_id:p.topico_id||null,frente:p.frente,verso:p.verso,citacao:p.citacao||null,arquivo:p.arquivo||null,pagina:p.pagina||null,origem:'ia',gerado_em:p.gerado_em||agora});
 });
 var vivos={};(S.pend||[]).forEach(function(p){vivos[p.id]=1});
 Object.keys(H.sug).forEach(function(id){
  if(H.dec[id]||vivos[id]||!H.meus[id]||!H.sug[id].frente)return;
  if(window.SRS&&SRS.get(id))return;
  H.dec[id]=1;
  SYNC.registrar('cartao_descartado',{id:id,topico_id:H.sug[id].topico_id||null});
 });
 if(!H.legado){H.legado=true;importarLegado(S)}
}
function resultado(S,m){
 var fila=(S.q&&S.q.fila)||m.q||[],pk=(S.q&&S.q.pick)||[],hj=hojeStr(),certas=0;
 fila.forEach(function(id,i){var q=window.QB&&QB.get(id);if(q&&pk[i]!==undefined&&pk[i]===q.correta)certas++});
 return {q:{certas:certas,respondidas:pk.filter(function(x){return x!==undefined}).length,total:fila.length},
  cartoes_revistos:(S.cd&&S.cd.rated)||0,
  erros:(S.erros||[]).filter(function(e){return e.topico===m.tid&&String(e.t).slice(0,10)===hj}).length,xp:S.xp||0};
}
// Uma vez por aparelho: o que já existia no estado antes desta aba (mapas e redações antigas) entra no histórico.
function importarLegado(S){
 DB.get('hist_legado').then(function(f){
  if(f)return;
  var M=modelo(),ids={};Object.keys(M.red).forEach(function(k){ids[k]=1});
  var mapas=S.mapas||{};
  Object.keys(mapas).forEach(function(tid){Object.keys(mapas[tid]||{}).forEach(function(j){
   var e=mapas[tid][j];if(!e||!e.mapa)return;
   SYNC.registrar('missao_salva',{id:DB.uuid(),topico_id:tid,disciplina:e.dn||null,topico:e.tn||null,parte:(+e.j||0)+1,total:e.n||null,rodada:e.rodada||0,mapa:e.mapa,concluida:true,concluida_em:e.em||null,preparada_em:e.em||null,legado:true});
  })});
  (S.redacoes||[]).forEach(function(it){
   if(!it||!UUID.test(String(it.id))||ids[it.id]||!it.proposta)return;
   SYNC.registrar('redacao_proposta',{id:it.id,modo:it.modo||null,topico_id:it.topico_id||null,proposta:it.proposta,modelo:it.modelo||null,reserva:!!it.reserva,em:it.em,legado:true});
   if(it.texto&&it.avaliacao)SYNC.registrar('redacao_avaliada',{id:it.id,texto:it.texto,avaliacao:it.avaliacao,modelo:it.modelo||null,reserva:!!it.reserva,motivo_reserva:it.motivo_reserva||null,em:it.em,legado:true});
  });
  return DB.set('hist_legado',true);
 }).catch(function(){});
}

/* ---------- Reidratação a partir do servidor ---------- */
function sincronizar(reiniciar){
 if(H.buscando)return;
 if(!navigator.onLine){H.rede='Sem rede. Mostrando o que está neste aparelho.';rerender(true);return}
 if(!token()){H.rede='';return}
 H.buscando=true;H.rede='Buscando o histórico no servidor...';rerender(true);
 function pag(c,n){
  return fetch('/api/historico',{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify({depois:c,limite:100})}).then(function(r){
   if(!r.ok)throw new Error('http '+r.status);return r.json();
  }).then(function(j){
   if(!j||!j.ok)throw new Error('resposta');
   var ev=j.eventos||[],ult=ev.length?ev[ev.length-1]:null,cur=j.proximo||(ult?{ts:ult.ts,id:ult.id}:c);
   return guardar(ev).then(function(){return cur&&(j.proximo||ult)?DB.set('hist_cursor',cur):null}).then(function(){
    if(j.proximo&&n<400)return pag(j.proximo,n+1);
   });
  });
 }
 (reiniciar?Promise.resolve(null):DB.get('hist_cursor')).then(function(c){return pag(c||null,0)}).then(function(){
  H.buscando=false;H.rede='Atualizado com o servidor.';rerender(true);
 }).catch(function(){
  H.buscando=false;H.rede='Não foi possível falar com o servidor. Mostrando o que está neste aparelho.';rerender(true);
 });
}

/* ---------- Peças de tela ---------- */
function marcar(txt,lista){
 txt=String(txt||'');var rs=[];
 (lista||[]).forEach(function(s){if(typeof s!=='string'||s.length<3)return;var i=txt.indexOf(s);if(i>=0)rs.push([i,i+s.length])});
 rs.sort(function(a,b){return a[0]-b[0]});
 var m=[];rs.forEach(function(r){var u=m[m.length-1];if(u&&r[0]<=u[1])u[1]=Math.max(u[1],r[1]);else m.push([r[0],r[1]])});
 var h='',pos=0;
 m.forEach(function(r){h+=esc(txt.slice(pos,r[0]))+'<mark class="hx-mk">'+esc(txt.slice(r[0],r[1]))+'</mark>';pos=r[1]});
 return h+esc(txt.slice(pos));
}
function fonteTxt(f){
 if(!f)return '';
 if(typeof f==='string')return f;
 if(f.tipo==='calculo')return 'questão de cálculo gerada por código'+(f.nome?' ('+f.nome+')':'')+', conferida por dois caminhos de cálculo';
 return (f.arquivo||'arquivo')+(f.pagina?', página '+f.pagina:'')+(f.citacao?'. “'+f.citacao+'”':'');
}
function chip(t,cl){return '<span class="chip'+(cl?' '+cl:'')+'">'+esc(t)+'</span>'}
function bt(acao,valor,rotulo,cl,extra){return '<button type="button" class="btn'+(cl?' '+cl:'')+'" data-hx="'+acao+'"'+(valor!==undefined&&valor!==null?' data-hv="'+esc(valor)+'"':'')+(extra||'')+'>'+rotulo+'</button>'}
function sw(acao,valor,rotulo,ativo){return '<button type="button" class="sw sm" data-hx="'+acao+'" data-hv="'+esc(valor)+'" aria-pressed="'+!!ativo+'">'+rotulo+'</button>'}
function vazio(t){return '<section class="card"><p class="muted">'+esc(t)+'</p></section>'}
function textoLinhas(t){return '<div class="hx-texto">'+esc(t)+'</div>'}

/* ---------- Lista: linha do tempo por dia ---------- */
function entradasPorDia(M){
 var dias={};
 function Dd(d){return dias[d]||(dias[d]={dia:d,ent:{},desc:false})}
 function ent(d,key,mid){var x=Dd(d).ent;return x[key]||(x[key]={dia:d,key:key,missao_id:mid,missao:null,q:0,qOk:0,vf:0,vfOk:0,sim:0,simOk:0,cart:0,err:0,tid:null})}
 Object.keys(M.missoes).forEach(function(id){
  var m=M.missoes[id],d=diaDe(m.concluida_em||m.iniciada_em||m.preparada_em||m.ts),x=ent(d,id,id);x.missao=m;x.tid=m.topico_id||null;
 });
 M.resp.forEach(function(r){
  var mid=r.p.missao_id||null,x=ent(diaDe(r.e.ts),mid||'av',mid);
  x[r.tipo]++;if(r.p.ok||r.p.correta===true)x[r.tipo+'Ok']++;if(!x.tid)x.tid=r.p.topico_id||null;
 });
 M.cartoes.forEach(function(c){var mid=c.p.missao_id||null,x=ent(diaDe(c.e.ts),mid||'av',mid);x.cart++;if(!x.tid)x.tid=c.p.topico_id||null});
 Object.keys(M.aulas).forEach(function(k){var au=M.aulas[k],mid=au.missao_id||null,x=ent(diaDe(au.ts),mid||'av',mid);x.aula=au;if(!x.tid)x.tid=au.topico_id||null});
 Object.keys(M.erros).forEach(function(id){var er=M.erros[id],mid=er.missao_id||null,x=ent(diaDe(er.t||er.ts),mid||'av',mid);x.err++;if(!x.tid)x.tid=er.topico_id||er.topico||null});
 Object.keys(M.descansos).forEach(function(d){Dd(d).desc=true});
 Object.keys(M.unid).forEach(function(d){Dd(d).unid=M.unid[d]});
 Object.keys(M.rels).forEach(function(d){Dd(d).rel=M.rels[d].length});
 return dias;
}
function passa(x){
 var t=V.ftipo;
 if(t==='missoes'&&!x.missao)return false;
 if(t==='questoes'&&!(x.q||x.vf||x.sim))return false;
 if(t==='cartoes'&&!x.cart)return false;
 if(t==='erros'&&!x.err)return false;
 if(V.fdisc||V.ftop){
  var i=infoTop(x.tid,x.missao);
  if(V.fdisc&&i.disc!==V.fdisc)return false;
  if(V.ftop&&i.top!==V.ftop)return false;
 }
 return true;
}
function filtros(opcoes,tipos){
 var ds=Object.keys(opcoes.disc).sort(),ts=Object.keys(opcoes.top[V.fdisc]||{}).sort();
 if(!V.fdisc)ts=Object.keys(opcoes.topAll).sort();
 var sel=function(id,rot,lista,cur){return '<div class="field"><label for="'+id+'">'+rot+'</label><select id="'+id+'" class="input"><option value="">Todos</option>'+lista.map(function(x){return '<option value="'+esc(x)+'"'+(x===cur?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></div>'};
 return '<section class="card hx-filtros"><div class="tabs" role="group" aria-label="Tipo">'+tipos.map(function(t){return sw('tipo',t[0],t[1],V.ftipo===t[0])}).join('')+'</div>'+
  (ds.length||ts.length?'<div class="form" style="margin-top:12px">'+sel('hx-disc','Disciplina',ds,V.fdisc)+sel('hx-top','Tópico',ts,V.ftop)+'</div>':'')+'</section>';
}
function cabecalho(M){
 var nv=Object.keys(M.faladas).length+Object.keys(M.duvidas).length,nm=Object.keys(M.missoes).length,nr=Object.keys(M.red).filter(function(k){return M.red[k].prop||M.red[k].aval}).length;
 return '<div class="tabs hx-abas" role="group" aria-label="Seções">'+
  '<button type="button" class="sw" data-hx="aba" data-hv="dias" aria-pressed="'+(V.aba==='dias')+'">Por dia</button>'+
  '<button type="button" class="sw" data-hx="aba" data-hv="redacoes" aria-pressed="'+(V.aba==='redacoes')+'">Redações'+(nr?' ('+nr+')':'')+'</button>'+
  '<button type="button" class="sw" data-hx="aba" data-hv="voz" aria-pressed="'+(V.aba==='voz')+'">Dúvidas e respostas faladas'+(nv?' ('+nv+')':'')+'</button></div>';
}
function listaDias(M){
 var dias=entradasPorDia(M),ks=Object.keys(dias).sort().reverse();
 var op={disc:{},top:{},topAll:{}};
 ks.forEach(function(k){Object.keys(dias[k].ent).forEach(function(e){var x=dias[k].ent[e],i=infoTop(x.tid,x.missao);if(i.disc){op.disc[i.disc]=1;(op.top[i.disc]=op.top[i.disc]||{});if(i.top)op.top[i.disc][i.top]=1}if(i.top)op.topAll[i.top]=1})});
 var tipos=[['todos','Tudo'],['missoes','Missões'],['questoes','Questões'],['cartoes','Cartões'],['erros','Erros']];
 var f=filtros(op,tipos),h='',n=0;
 var semFiltro=V.ftipo==='todos'&&!V.fdisc&&!V.ftop;
 ks.forEach(function(k){
  MM=M;var d=dias[k],itens=Object.keys(d.ent).map(function(e){return d.ent[e]}).filter(passa);
  if(!itens.length&&!((d.desc||d.unid)&&semFiltro))return;
  n++;
  h+='<section class="card hx-dia"><div class="card-h"><h2 class="h2">'+esc(tituloDia(k))+'</h2>'+(d.desc&&semFiltro?chip('Descanso registrado','ok'):'')+(d.unid&&semFiltro?chip('Dia completo, '+(d.unid.minutos||0)+' min','ok'):'')+(d.rel&&semFiltro?chip(plural(d.rel,'releitura','releituras'),'violet'):'')+'</div><div class="hx-itens">'+itens.map(itemDia).join('')+(!itens.length?'<p class="muted">'+esc(d.unid?textoUnidade(d.unid):'Nenhuma atividade registrada neste dia.')+'</p>':'')+'</div></section>';
 });
 if(!n)h=vazio(Object.keys(M.missoes).length||M.resp.length||M.cartoes.length||Object.keys(M.erros).length?'Nada neste filtro.':'Nada registrado ainda. Cada missão, resposta, erro e redação que você fizer fica guardado aqui, para consultar depois.');
 return f+h;
}
var MM=null;
// Resumo do dia que foi cumprido (evento dia_concluido): o que a agenda pôs na unidade daquele dia.
function textoUnidade(u){
 var R=(window.AGENDA&&AGENDA.ROTULO)||{},l=(u.blocos||[]).map(function(b){return (R[b.tipo]||b.tipo)+(b.n>1?' ('+b.n+')':'')});
 return l.length?'Unidade do dia: '+l.join(', ')+'.':'Dia cumprido.';
}
function itemDia(x){
 var m=x.missao||(x.missao_id&&MM&&MM.missoes[x.missao_id])||null,i=infoTop(x.tid,m),ch=[];
 var nq=x.q+x.vf+x.sim,nqOk=x.qOk+x.vfOk+x.simOk;   // respostas antigas de V ou F e simulado entram na mesma conta
 if(nq)ch.push(chip('Questões '+nqOk+'/'+nq,nqOk===nq?'ok':''));
 if(x.aula)ch.unshift(chip('Aula concluída','ok'));
 if(x.cart)ch.push(chip(plural(x.cart,'cartão revisto','cartões revistos'),'violet'));
 if(x.err)ch.push(chip(plural(x.err,'erro','erros'),'bad'));
 if(m){
  var estado=m.concluida?chip('Concluída','ok'):(m.iniciada_em?chip('Em andamento','warn'):chip('Preparada','mute'));
  var parte=m.parte?'Parte '+m.parte+(m.total?' de '+m.total:''):'';
  return '<button type="button" class="node hx-item" data-hx="missao" data-hv="'+esc(m.id)+'"><i></i><div><b>'+esc(i.top||'Missão')+'</b><span>'+esc([i.disc,parte,m.rodada>0?'revisão':''].filter(Boolean).join(' · '))+'</span><div class="hx-chips">'+estado+ch.join('')+'</div></div></button>';
 }
 if(x.missao_id){
  return '<button type="button" class="node hx-item" data-hx="missao" data-hv="'+esc(x.missao_id)+'"><i></i><div><b>'+esc(i.top||'Missão sem registro do conteúdo')+'</b><span>'+esc(i.disc||'Registro antigo')+'</span><div class="hx-chips">'+ch.join('')+'</div></div></button>';
 }
 return '<button type="button" class="node hx-item" data-hx="avulso" data-hv="'+esc(x.dia)+'"><i></i><div><b>Respostas sem missão</b><span>'+esc(i.top||'Sem tópico')+'</span><div class="hx-chips">'+ch.join('')+'</div></div></button>';
}

/* ---------- Detalhe de missão ---------- */
function calcBloco(p,q){
 var o=(p&&p.origem)||(q&&q.origem);if(o!=='calculo')return '';
 var rs=(p&&p.resolucao)||(q&&q.resolucao)||[];
 return '<p class="src">'+chip('Cálculo conferido por código','ok')+'</p>'+(rs.length?'<ol class="clean">'+rs.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol>':'');
}
function cardVf(r,q){
 var p=r?r.p:{},a=p.afirmacao||(q&&q.afirmacao),gab=typeof p.gabarito==='boolean'?p.gabarito:(q&&typeof q.gabarito==='boolean'?q.gabarito:null);
 var marcou=typeof p.marcou==='boolean'?p.marcou:null,ok=r?p.ok:null;
 var com=p.comentario||(q&&q.comentario),tq=p.truque||(q&&q.truque),fo=p.fonte||(q&&q.fonte);
 var rot=function(v){return v===null?'não registrado':(v?'Verdadeiro':'Falso')};
 return '<article class="card hx-resp'+(ok===false?' errou':'')+'"><div class="card-h"><p class="eyebrow">V ou F'+(r?' · '+hora(r.e.ts):'')+'</p>'+(ok===null?chip('Sem resposta','mute'):(ok?chip('Acertou','ok'):chip('Errou','bad')))+'</div>'+
  (a?'<div class="stmt">'+esc(a)+'</div>':'<p class="muted">Registro antigo, sem o texto da afirmação. Só ficou guardado se acertou ou errou.</p>')+
  '<div class="trio"><div><span class="lbl">Você marcou</span><p>'+rot(marcou)+'</p></div><div><span class="lbl">Gabarito</span><p>'+rot(gab)+'</p></div>'+(p.tempo_ms!==undefined&&p.tempo_ms!==null?'<div><span class="lbl">Tempo</span><p>'+esc(tempoTxt(p.tempo_ms))+'</p></div>':'')+'</div>'+
  (com?'<p>'+esc(com)+'</p>':'')+(tq&&TRUQUES[tq]?'<p class="src">Truque da banca: '+esc(TRUQUES[tq])+'.</p>':'')+
  (p.porque?'<p class="src"><b>Sua explicação'+(p.voz?' (por voz)':'')+':</b> '+esc(p.porque)+'</p>':'')+
  (fo?'<p class="src">Fonte: '+esc(fonteTxt(fo))+'</p>':'')+calcBloco(p,q)+'</article>';
}
function cardSim(r,q){
 var p=r?r.p:{},en=p.enunciado||(q&&q.enunciado),alts=p.alternativas||(q&&q.alternativas)||[],cor=ehNum(p.correta)?p.correta:(q&&ehNum(q.correta)?q.correta:null),
  pq=p.porques||(q&&q.porques)||[],k=r&&ehNum(p.k)?p.k:null,fo=p.fonte||(q&&q.fonte),ok=r?p.ok:null;
 var op=alts.map(function(t,j){var cl=j===cor?' right':(j===k?' wrong':'');return '<li class="hx-alt'+cl+'"><b>'+'ABCDE'[j]+'</b><span>'+esc(t)+(j===k?' <em>(sua resposta)</em>':'')+(j===cor?' <em>(correta)</em>':'')+(pq[j]?'<small>'+esc(pq[j])+'</small>':'')+'</span></li>'}).join('');
 return '<article class="card hx-resp'+(ok===false?' errou':'')+'"><div class="card-h"><p class="eyebrow">Simulado'+(r?' · '+hora(r.e.ts):'')+'</p>'+(ok===null?chip('Sem resposta','mute'):(ok?chip('Acertou','ok'):chip('Errou','bad')))+'</div>'+
  (en?'<div class="stmt">'+esc(en)+'</div>':'<p class="muted">Registro antigo, sem o texto da questão. Só ficou guardado se acertou ou errou.</p>')+
  (op?'<ol class="hx-alts">'+op+'</ol>':(r&&ehNum(p.k)?'<p class="src">Você marcou a alternativa '+'ABCDE'[p.k]+'. O texto das alternativas não foi guardado.</p>':''))+
  (p.tempo_ms!==undefined&&p.tempo_ms!==null?'<p class="src">Tempo: '+esc(tempoTxt(p.tempo_ms))+'</p>':'')+(fo?'<p class="src">Fonte: '+esc(fonteTxt(fo))+'</p>':'')+calcBloco(p,q)+'</article>';
}
/* Questão do banco (estilo Cesgranrio): enunciado, as cinco alternativas com o porquê de cada uma, a pegadinha e a fonte. */
function cardQuestao(r){
 var p=r.p,alts=p.alternativas||[],cor=ehNum(p.correta_idx)?p.correta_idx:null,k=ehNum(p.marcada)?p.marcada:null,pq=p.porques||[],ok=p.correta===true;
 var op=alts.map(function(t,j){var cl=j===cor?' right':(j===k?' wrong':'');return '<li class="hx-alt'+cl+'"><b>'+'ABCDE'[j]+'</b><span>'+esc(t)+(j===k?' <em>(sua resposta)</em>':'')+(j===cor?' <em>(correta)</em>':'')+(pq[j]?'<small>'+esc(pq[j])+'</small>':'')+'</span></li>'}).join('');
 return '<article class="card hx-resp'+(ok?'':' errou')+'"><div class="card-h"><p class="eyebrow">Questão'+(p.revisao?' · revisão':'')+' · '+hora(r.e.ts)+'</p>'+(ok?chip('Acertou','ok'):chip('Errou','bad'))+'</div>'+
  '<div class="stmt">'+esc(p.enunciado||'')+'</div>'+(op?'<ol class="hx-alts">'+op+'</ol>':'')+
  (p.truque&&TRUQUES[p.truque]?'<p class="src">Pegadinha: '+esc(TRUQUES[p.truque])+'.</p>':'')+
  (p.porque?'<p class="src"><b>Sua explicação'+(p.voz?' (por voz)':'')+':</b> '+esc(p.porque)+'</p>':'')+
  (p.tempo_ms!==undefined&&p.tempo_ms!==null?'<p class="src">Tempo: '+esc(tempoTxt(p.tempo_ms))+'</p>':'')+(p.fonte?'<p class="src">Fonte: '+esc(fonteTxt(p.fonte))+'</p>':'')+calcBloco(p,null)+'</article>';
}
function cardCartao(c){
 var p=c.p,k=p.cartao||{},nota=['','Errei','Difícil','Bom','Fácil'][p.nota]||'';
 return '<article class="card hx-resp"><div class="card-h"><p class="eyebrow">Cartão · '+hora(c.e.ts)+'</p>'+(nota?chip(nota,p.nota>=3?'ok':(p.nota===1?'bad':'warn')):'')+'</div><div class="stmt">'+esc(k.frente||'(sem texto)')+'</div><p>'+esc(k.verso||'')+'</p>'+(p.fonte?'<p class="src">Fonte: '+esc(fonteTxt(p.fonte))+'</p>':'')+(p.tempo_ms!==undefined&&p.tempo_ms!==null?'<p class="src">Tempo: '+esc(tempoTxt(p.tempo_ms))+'</p>':'')+'</article>';
}
function cardErro(e){
 return '<article class="card hx-resp errou"><div class="card-h"><p class="eyebrow">'+(e.tipo==='vf'?'V ou F':(e.tipo==='sim'?'Simulado':'Questão'))+' · '+dataCurta(e.t||e.ts)+'</p>'+(e.caixa?chip(CAIXAS[e.caixa]||e.caixa,'rose')+(e.truque?chip(TRUQUES[e.truque]||e.truque,'mute'):''):chip('Sem classificar','mute'))+'</div><div class="stmt">'+esc(e.enunciado||'')+'</div><div class="trio"><div><span class="lbl">O que eu pensei</span><p>'+esc(e.pensou||'')+'</p></div><div><span class="lbl">O certo</span><p>'+esc(e.certo||'')+'</p></div><div><span class="lbl">Fonte</span><p>'+esc(e.fonte||'')+'</p></div></div>'+(e.resolvido?'<p class="src">Marcado como resolvido.</p>':'')+'</article>';
}
function topo(eyebrow,titulo,extra){
 return '<header class="page-head"><div><p class="eyebrow">'+esc(eyebrow)+'</p><h1 class="h1">'+esc(titulo)+'</h1></div>'+bt('voltar',null,'Voltar ao histórico')+'</header>'+(extra||'');
}
// Aula guiada concluída: o que a pessoa respondeu nas práticas (o texto da aula em si fica em Edital, "Aulas deste tópico").
function cardAula(a){
 var rs=a.respostas||[],min=a.tempo?Math.max(1,Math.round(a.tempo/60)):null;
 var topo='<section class="card"><p>'+esc((a.titulo?a.titulo+'. ':'')+(a.telas||0)+' telas, '+(a.respondidas!==undefined?a.respondidas:rs.length)+' de '+(a.praticas||0)+(a.praticas===1?' prática respondida':' práticas respondidas')+', '+(a.acertos||0)+(a.acertos===1?' acerto':' acertos')+(min?', cerca de '+min+' min':'')+'.')+'</p>'+(a.modelo?'<p class="src">Gerada por '+esc(a.modelo)+'.</p>':'')+'</section>';
 return topo+rs.map(function(r){
  return '<section class="card hx-q"><p class="eyebrow">Prática da tela '+esc(r.tela)+(r.tipo_pratica?', '+esc(r.tipo_pratica):'')+'</p><div class="stmt">'+esc(r.enunciado)+'</div><p>Sua resposta: '+esc(r.escolha)+' '+chip(r.ok?'Certa':'Errada',r.ok?'ok':'bad')+'</p>'+(r.ok?'':'<p>Certa: '+esc(r.correta)+'</p>')+(r.truque&&TRUQUES[r.truque]?'<p class="src">Pegadinha da banca: '+esc(TRUQUES[r.truque])+'.</p>':'')+'</section>';
 }).join('');
}
function detMissao(M,id){
 var m=M.missoes[id],rs=M.resp.filter(function(r){return r.p.missao_id===id}),vfs={},sims={},qs=[];
 var cs=M.cartoes.filter(function(c){return c.p.missao_id===id}),es=Object.keys(M.erros).map(function(k){return M.erros[k]}).filter(function(e){return e.missao_id===id});
 var au=M.aulas[id]||null;
 if(!m&&!rs.length&&!cs.length&&!es.length&&!au)return null;
 rs.forEach(function(r){if(r.tipo==='q')qs.push(r);else (r.tipo==='vf'?vfs:sims)[r.p.i]=r});
 var i=infoTop(m&&m.topico_id,m);
 if(!m){var r0=rs[0];if(r0)i=infoTop(r0.p.topico_id,null)}
 var nVf=Math.max(m&&m.vf?m.vf.length:0,Object.keys(vfs).length?Math.max.apply(null,Object.keys(vfs).map(Number))+1:0);
 var nSim=Math.max(m&&m.sim?m.sim.length:0,Object.keys(sims).length?Math.max.apply(null,Object.keys(sims).map(Number))+1:0);
 var subs=[['aula','Aula',au?1:0],['mapa','Mapa',m&&m.mapa?1:0],['q','Questões',qs.length],['vf','V ou F',nVf],['sim','Simulado',nSim],['cart','Cartões',cs.length],['erros','Erros',es.length]];
 // V ou F e simulado só aparecem em missões antigas, que ainda têm essas respostas
 subs=subs.filter(function(s){return ((s[0]!=='vf'&&s[0]!=='sim')||s[2]>0)&&(s[0]!=='aula'||s[2]>0)});
 if(!m||!m.mapa)subs=subs.filter(function(s){return s[0]!=='mapa'});
 if(!subs.some(function(s){return s[0]===V.msub}))V.msub=subs.length?subs[0][0]:'q';
 var tabs='<div class="tabs hx-abas" role="group" aria-label="Partes da missão">'+subs.map(function(s){return '<button type="button" class="sw sm" data-hx="msub" data-hv="'+s[0]+'" aria-pressed="'+(V.msub===s[0])+'">'+s[1]+(s[0]==='mapa'||s[0]==='aula'?'':' ('+s[2]+')')+'</button>'}).join('')+'</div>';
 var corpo='';
 if(V.msub==='aula'&&au){corpo=cardAula(au)}
 else if(V.msub==='mapa'&&m&&m.mapa&&app().mapaHtml){corpo=app().mapaHtml(m.mapa,{dn:m.disciplina||i.disc,tn:m.topico||i.top,j:(m.parte||1)-1,n:m.total||1})}
 else if(V.msub==='q'){corpo=qs.map(cardQuestao).join('')||vazio('Nenhuma questão respondida nesta missão.')}
 else if(V.msub==='vf'){for(var a=0;a<nVf;a++)corpo+=cardVf(vfs[a],m&&m.vf&&m.vf[a]);if(!nVf)corpo=vazio('Nenhuma resposta de V ou F nesta missão.')}
 else if(V.msub==='sim'){for(var b=0;b<nSim;b++)corpo+=cardSim(sims[b],m&&m.sim&&m.sim[b]);if(!nSim)corpo=vazio('Nenhuma resposta de simulado nesta missão.')}
 else if(V.msub==='cart'){corpo=cs.map(cardCartao).join('')||vazio('Nenhum cartão revisto nesta missão.')}
 else if(V.msub==='erros'){corpo=es.map(cardErro).join('')||vazio('Nenhum erro registrado nesta missão.')}
 var res=m&&m.resultado,kp='';
 if(res){kp='<div class="summary hx-kp">'+(res.q?'<div class="card kpi"><span class="kpi-n">'+res.q.certas+'/'+res.q.total+'</span><span class="kpi-l">Questões certas</span></div>':'')+(res.vf?'<div class="card kpi"><span class="kpi-n">'+res.vf.certas+'/'+res.vf.total+'</span><span class="kpi-l">V ou F certas</span></div>':'')+(res.sim?'<div class="card kpi"><span class="kpi-n">'+res.sim.certas+'/'+res.sim.total+'</span><span class="kpi-l">Simulado</span></div>':'')+'<div class="card kpi"><span class="kpi-n">'+(res.cartoes_revistos||0)+'</span><span class="kpi-l">Cartões revistos</span></div><div class="card kpi"><span class="kpi-n">'+(res.erros||0)+'</span><span class="kpi-l">Erros</span></div></div>'}
 var sub=m?[m.parte?'Parte '+m.parte+(m.total?' de '+m.total:''):'',m.fase==='consolidacao'?'consolidação':(m.fase?'cobertura':''),dataCurta(m.concluida_em||m.iniciada_em||m.preparada_em||m.ts)].filter(Boolean).join(' · '):'Missão sem registro do conteúdo';
 var mod=m&&(m.modelo_mapa||m.modelo_questoes)?'<p class="src">Gerada por '+esc([m.modelo_mapa,m.modelo_questoes].filter(function(x,j,l){return x&&l.indexOf(x)===j}).join(' e '))+'.</p>':'';
 return topo(i.disc||'Missão',i.top||'Missão',null)+'<section class="card"><p>'+esc(sub)+(m?' '+(m.concluida?'Concluída.':(m.iniciada_em?'Em andamento.':'Preparada, ainda não iniciada.')):'')+'</p>'+mod+kp+'</section>'+tabs+corpo;
}
function detAvulso(M,dia){
 var rs=M.resp.filter(function(r){return !r.p.missao_id&&diaDe(r.e.ts)===dia}),cs=M.cartoes.filter(function(c){return !c.p.missao_id&&diaDe(c.e.ts)===dia}),
  es=Object.keys(M.erros).map(function(k){return M.erros[k]}).filter(function(e){return !e.missao_id&&diaDe(e.t||e.ts)===dia});
 if(!rs.length&&!cs.length&&!es.length)return null;
 return topo('Sem missão',tituloDia(dia),null)+rs.map(function(r){return r.tipo==='q'?cardQuestao(r):(r.tipo==='vf'?cardVf(r,null):cardSim(r,null))}).join('')+cs.map(cardCartao).join('')+es.map(cardErro).join('');
}

/* ---------- Redações ---------- */
function listaRed(M){
 var ids=Object.keys(M.red).filter(function(k){return M.red[k].prop||M.red[k].aval});
 var op={disc:{},top:{},topAll:{}};
 ids.forEach(function(k){var tid=redTid(M.red[k]),i=infoTop(tid,null);if(i.disc){op.disc[i.disc]=1;(op.top[i.disc]=op.top[i.disc]||{});if(i.top)op.top[i.disc][i.top]=1}if(i.top)op.topAll[i.top]=1});
 var f=filtros(op,[['todos','Todas'],['redacao','Redação'],['tecnica','Discursiva técnica']]);
 var l=ids.map(function(k){return M.red[k]}).filter(function(r){
  var modo=redModo(r);
  if(V.ftipo!=='todos'&&modo!==V.ftipo)return false;
  if(V.fdisc||V.ftop){var i=infoTop(redTid(r),null);if(V.fdisc&&i.disc!==V.fdisc)return false;if(V.ftop&&i.top!==V.ftop)return false}
  return true;
 }).sort(function(a,b){return (a.ts||'')<(b.ts||'')?1:-1});
 var h=l.map(function(r){
  var av=r.aval&&r.aval.avaliacao,pr=r.prop&&r.prop.proposta,nv=Object.keys(r.vers).length,i=infoTop(redTid(r),null);
  var nota=av&&ehNum(av.nota_total)?'Nota '+fmt(av.nota_total)+' de '+fmt(av.nota_maxima||10):(r.aval?'Corrigida':'Sem correção ainda');
  return '<button type="button" class="node hx-item" data-hx="red" data-hv="'+esc(r.id)+'"><i></i><div><b>'+esc((pr&&(pr.titulo||pr.tema))||(r.prop&&r.prop.titulo)||'Redação')+'</b><span>'+esc([dataCurta(r.ts),MODOS[redModo(r)]||'',i.top].filter(Boolean).join(' · '))+'</span><div class="hx-chips">'+chip(nota,av?'ok':'mute')+(nv?chip(plural(nv,'versão melhorada','versões melhoradas'),'violet'):'')+'</div></div></button>';
 }).join('');
 return f+(h?'<section class="card"><div class="hx-itens">'+h+'</div></section>':vazio(ids.length?'Nada neste filtro.':'Nenhuma redação ou discursiva ainda. A proposta, o seu texto, a correção completa e as versões melhoradas ficam guardados aqui.'));
}
function redTid(r){return (r.prop&&r.prop.topico_id)||(r.aval&&r.aval.topico_id)||null}
function redModo(r){return (r.prop&&r.prop.modo)||(redTid(r)?'tecnica':'redacao')}
function paras(t){return String(t||'').split(/\n+/).filter(function(x){return x.trim()}).map(function(x){return '<p>'+esc(x)+'</p>'}).join('')}
function lista(titulo,l){return l&&l.length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">'+titulo+'</h2><ul class="clean">'+l.map(function(x){return '<li>'+esc(typeof x==='string'?x:(x&&(x.texto||x.descricao||x.motivo||JSON.stringify(x)))||'')+'</li>'}).join('')+'</ul></section>':''}
function corCrit(n,m){var q=m?n/m:0;return q>=.7?'var(--ok)':(q>=.4?'var(--warn)':'var(--c-rose)')}
function detRed(M,id){
 var r=M.red[id];if(!r||!(r.prop||r.aval))return null;
 var pr=(r.prop&&r.prop.proposta)||{},av=(r.aval&&r.aval.avaliacao)||null,texto=(r.aval&&r.aval.texto)||'',vs=Object.keys(r.vers).map(function(k){return r.vers[k]}).sort(function(a,b){return a.ts<b.ts?1:-1});
 var subs=[['proposta','Proposta'],['texto','Seu texto'],['correcao','Correção'],['versoes','Versões melhoradas ('+vs.length+')']];
 if(!V.rsub||!subs.some(function(s){return s[0]===V.rsub}))V.rsub=av?'correcao':'proposta';
 var tabs='<div class="tabs hx-abas" role="group" aria-label="Partes da redação">'+subs.map(function(s){return '<button type="button" class="sw sm" data-hx="rsub" data-hv="'+s[0]+'" aria-pressed="'+(V.rsub===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>';
 var corpo='';
 if(V.rsub==='proposta'){
  corpo=r.prop?'<section class="card"><div class="stmt">'+esc(pr.tema||pr.titulo||'')+'</div><div class="hx-prosa">'+paras(pr.comando)+'</div>'+((pr.linhas_min&&pr.linhas_max)?'<p class="src">Entre '+pr.linhas_min+' e '+pr.linhas_max+' linhas.</p>':'')+(r.prop.modelo?'<p class="src">Proposta gerada por '+esc(r.prop.modelo)+(r.prop.reserva?' (modelo de reserva)':'')+'.</p>':'')+'</section>'+
   (pr.textos_apoio&&pr.textos_apoio.length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Textos de apoio</h2>'+pr.textos_apoio.map(function(t){return '<div class="hx-apoio"><b>'+esc(t.titulo||'Texto')+'</b><div class="hx-prosa">'+paras(t.texto)+'</div></div>'}).join('')+'</section>':'')+lista('Informações de apoio',pr.informacoes_apoio)+lista('O que a resposta devia cobrir',pr.pontos_esperados):vazio('A proposta desta redação não foi registrada.');
 }else if(V.rsub==='texto'){
  var pal=texto.trim()?texto.trim().split(/\s+/).length:0;
  corpo=texto?'<section class="card"><div class="card-h"><h2 class="h2">Seu texto</h2>'+chip(pal+' palavras','mute')+(r.aval.linhas?chip('≈ '+r.aval.linhas+' linhas','mute'):'')+'</div>'+textoLinhas(texto)+'</section>':vazio('O texto escrito ainda não foi enviado para correção, por isso não foi guardado.');
 }else if(V.rsub==='correcao'){
  corpo=av?corrHtml(av,r.aval):vazio('Ainda sem correção. Ela aparece aqui depois que o texto for enviado.');
 }else{
  corpo=versoesHtml(r,vs,texto);
 }
 var nota=av&&ehNum(av.nota_total)?'<div class="hx-nota"><span class="kpi-n">'+fmt(av.nota_total)+'</span><span class="kpi-l">de '+fmt(av.nota_maxima||10)+' pontos</span></div>':'';
 return topo(MODOS[redModo(r)]||'Redação',pr.titulo||pr.tema||'Redação',null)+(nota?'<section class="card">'+nota+(r.aval&&r.aval.modelo?'<p class="src">Corrigida por '+esc(r.aval.modelo)+(r.aval.reserva?' (modelo de reserva'+(r.aval.motivo_reserva?': '+esc(r.aval.motivo_reserva):'')+')':'')+', em '+dataCurta(r.aval.em||r.ts)+'.</p>':'')+'</section>':'')+tabs+corpo;
}
function corrHtml(av,aval){
 var cs=av.criterios||[];
 var crit=cs.map(function(c,k){
  var max=ehNum(c.maximo)?c.maximo:c.max,nota=+c.nota;
  return '<article class="card crit d'+(k%6)+'"><div class="card-h"><h3 class="h2" style="color:var(--dc)">'+esc(c.nome||c.id||'Critério')+'</h3><span class="num"><b>'+fmt(nota)+'</b>'+(ehNum(max)?' / '+fmt(max):'')+'</span></div>'+
   (ehNum(max)&&max>0?'<div class="bar" role="img" aria-label="'+esc(c.nome||'')+': '+fmt(nota)+' de '+fmt(max)+'"><i style="width:'+Math.max(0,Math.min(100,nota/max*100))+'%;background:'+corCrit(nota,max)+'"></i></div>':'')+
   (c.justificativa?'<p>'+esc(c.justificativa)+'</p>':'')+
   (c.trechos&&c.trechos.length?'<div class="cits"><p class="src">Trechos do seu texto que sustentam esta nota</p>'+c.trechos.map(function(x){return '<blockquote class="cit">“'+esc(x)+'”</blockquote>'}).join('')+'</div>':'')+
   (c.como_melhorar?'<p class="src"><b>Como melhorar:</b> '+esc(c.como_melhorar)+'</p>':'')+'</article>';
 }).join('');
 var erros=(av.erros_linguagem||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Erros de linguagem</h2><div class="list">'+av.erros_linguagem.map(function(e){return '<div class="row"><div><b>“'+esc(e.trecho||'')+'”</b><div class="muted" style="font-size:13px">'+esc(e.sugestao||'')+'</div></div>'+(e.tipo?chip(e.tipo,'mute'):'')+'</div>'}).join('')+'</div></section>':'';
 var pen=(av.penalidades||[]).length?lista('Penalidades',av.penalidades.map(function(p){return typeof p==='string'?p:((p.motivo||p.descricao||'')+(ehNum(p.pontos)?' (desconta '+fmt(p.pontos)+' pt)':''))})):'';
 return crit+pen+erros+lista('Repertório que você usou',av.citacoes_repertorio)+lista('Como enriquecer o texto',av.como_enriquecer)+lista('Pontos fortes',av.pontos_fortes)+lista('Para melhorar',av.melhorias);
}
function versoesHtml(r,vs,original){
 if(!vs.length)return vazio('Nenhuma versão melhorada ainda. Quando você pedir uma versão melhor depois da correção, ela fica guardada aqui, para você ler e comparar com o seu texto.');
 var sel=vs.filter(function(v){return v.id===V.vers})[0]||vs[0];
 var lst='<div class="tabs hx-abas" role="group" aria-label="Versões">'+vs.map(function(v,k){return sw('versao',v.id,'Versão '+(vs.length-k)+' · '+dataCurta(v.ts),v.id===sel.id)}).join('')+'</div>';
 var modo=V.vmodo||(window.innerWidth>=800?'lado':'alternar');
 var m2='<div class="tabs hx-abas" role="group" aria-label="Modo de comparação">'+sw('vmodo','lado','Lado a lado',modo==='lado')+sw('vmodo','alternar','Alternar',modo==='alternar')+'</div>';
 var fraco=sel.parecer==='texto_fraco';
 var parecer=(sel.parecer_texto||fraco)?'<section class="card'+(fraco?' hx-fraco':'')+'"><div class="card-h"><h2 class="h2">Parecer</h2>'+(fraco?chip('Texto fraco','warn'):chip('Viável','ok'))+'</div><p>'+esc(sel.parecer_texto||'O texto original está fraco demais para uma versão melhor confiável.')+'</p></section>':'';
 var alt=sel.alteracoes||[];
 var antes=alt.map(function(a){return a&&a.antes}),depois=alt.map(function(a){return a&&a.depois});
 var colO='<section class="card hx-col"><div class="card-h"><h2 class="h2">Seu texto</h2></div><div class="hx-texto">'+marcar(original,antes)+'</div></section>';
 var tm=sel.texto_melhorado||'';
 var colM='<section class="card hx-col"><div class="card-h"><h2 class="h2">Versão melhorada</h2>'+(sel.modelo?chip(sel.modelo+(sel.reserva?' (reserva)':''),'mute'):'')+'</div>'+(tm?'<div class="hx-texto">'+marcar(tm,depois)+'</div>':'<p class="muted">Nenhum texto melhorado foi gerado para esta versão.</p>')+'</section>';
 var comp;
 if(modo==='lado')comp='<div class="hx-lado">'+colO+colM+'</div>';
 else{var q=V.vsel==='orig'?'orig':'melh';comp='<div class="tabs hx-abas">'+sw('vsel','orig','Seu texto',q==='orig')+sw('vsel','melh','Versão melhorada',q==='melh')+'</div>'+(q==='orig'?colO:colM)}
 var ch=alt.length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">O que mudou e por quê ('+alt.length+')</h2><div class="list">'+alt.map(function(a){a=a||{};return '<div class="row hx-alt-r"><div><p class="hx-de"><span class="lbl">Antes</span> '+esc(a.antes||'')+'</p><p class="hx-para"><span class="lbl">Depois</span> '+esc(a.depois||'')+'</p><p class="src">'+esc(a.motivo||'')+'</p></div>'+(a.criterio?chip(a.criterio,'mute'):'')+'</div>'}).join('')+'</div></section>':'';
 return lst+parecer+m2+comp+ch+'<p class="src">As partes em destaque são as que mudaram. Versão gerada em '+dataCurta(sel.ts)+', fica salva no servidor e neste aparelho.</p>';
}


/* ---------- Dúvidas e respostas faladas ---------- */
var VEREDITO={mesmo_nucleo:['Mesmo núcleo','ok'],parcial:['Parcial','warn'],incompleta:['Incompleta','warn'],errada:['Errada','bad']};
var ORIGEM={web_speech:'Ditado do navegador',audio_transcrito:'Áudio transcrito',digitado:'Digitado'};
var NOTA_ROT=['','Errei','Difícil','Bom','Fácil'];
function ulh(t,l,cl){return l&&l.length?'<p class="src"><b>'+t+':</b></p><ul class="clean">'+l.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':''}
function cardFalada(f){
 var a=f.avaliacao||{},v=VEREDITO[a.veredito]||['Sem avaliação','mute'];
 return '<article class="card hx-resp"><div class="card-h"><p class="eyebrow">Resposta falada · '+dataCurta(f.ts)+' '+hora(f.ts)+'</p><div class="hx-chips">'+chip(v[0],v[1])+(ehNum(a.proximidade)?chip('Proximidade '+a.proximidade+' de 100','mute'):'')+(a.outras_palavras?chip('Outras palavras, mesmo conteúdo','teal'):'')+'</div></div>'+
  '<div class="stmt">'+esc(f.frente||'(sem texto)')+'</div>'+
  '<div class="trio"><div><span class="lbl">Resposta correta</span><p>'+esc(f.verso||'')+'</p></div><div><span class="lbl">O que você disse</span><p>'+esc(f.transcricao||'')+'</p></div></div>'+
  '<p class="src">'+esc([ORIGEM[f.origem]||f.origem||'',f.editada?'texto corrigido por você':'',f.auto?'comparada sozinha, sem conferir a transcrição':''].filter(Boolean).join(' · '))+'</p>'+
  (a.comentario?'<p>'+esc(a.comentario)+'</p>':'')+ulh('Você acertou',a.acertos)+ulh('Faltou',a.faltou)+ulh('Contradiz o cartão',a.erros)+
  '<p class="src">'+(f.nota_sugerida?'Sugestão da IA: <b>'+NOTA_ROT[f.nota_sugerida]+'</b>. ':'')+(f.nota_final?'Sua escolha: <b>'+NOTA_ROT[f.nota_final]+'</b>.':'Você ainda não avaliou este cartão.')+(f.modelo?' Avaliada por '+esc(f.modelo)+(f.reserva?' (modelo de reserva)':'')+'.':'')+'</p></article>';
}
function cardDuvida(d){
 var c=d.contexto||{},tr=d.trocas||[];
 return '<article class="card hx-resp"><div class="card-h"><p class="eyebrow">Dúvida sobre '+(d.tipo==='questao'?'questão':'cartão')+' · '+dataCurta(d.ts)+' '+hora(d.ts)+'</p>'+chip(plural(tr.length,'pergunta','perguntas'),'mute')+'</div>'+
  '<div class="stmt">'+esc(String(c.frente||c.enunciado||'(sem texto)').slice(0,300))+'</div>'+(c.verso?'<p class="src"><b>Resposta do cartão:</b> '+esc(c.verso)+'</p>':'')+
  tr.map(function(t){
   var s=t.sugestao_de_cartao;
   return '<div class="hx-alt-r"><p><span class="lbl">Você perguntou'+(t.origem&&t.origem!=='digitado'?' (por voz)':'')+'</span> '+esc(t.duvida)+'</p><div class="hx-prosa">'+paras(t.resposta)+'</div>'+
    '<p>'+(t.base_no_material?chip('Com base no seu material','ok'):chip('Fora do seu material, conferir na fonte','warn'))+'</p>'+
    (t.trecho_citado?'<blockquote class="cit">“'+esc(t.trecho_citado)+'”</blockquote>':'')+
    (s?'<p class="src"><b>Cartão sugerido:</b> '+esc(s.frente)+' / '+esc(s.verso)+' ('+(s.decisao==='criado'?'você criou':s.decisao==='nao'?'você não criou':'sem decisão')+')</p>':'')+
    (t.modelo?'<p class="src">Respondida por '+esc(t.modelo)+(t.reserva?' (modelo de reserva)':'')+'.</p>':'')+'</div>';
  }).join('')+'</article>';
}
function listaVoz(M){
 var itens=[];
 Object.keys(M.faladas).forEach(function(k){itens.push({k:'f',x:M.faladas[k]})});
 Object.keys(M.duvidas).forEach(function(k){itens.push({k:'d',x:M.duvidas[k]})});
 var op={disc:{},top:{},topAll:{}};
 itens.forEach(function(i){var t=infoTop(i.x.topico_id,null);if(t.disc){op.disc[t.disc]=1;(op.top[t.disc]=op.top[t.disc]||{});if(t.top)op.top[t.disc][t.top]=1}if(t.top)op.topAll[t.top]=1});
 var f=filtros(op,[['todos','Tudo'],['faladas','Respostas faladas'],['duvidas','Dúvidas']]);
 var l=itens.filter(function(i){
  if(V.ftipo==='faladas'&&i.k!=='f')return false;
  if(V.ftipo==='duvidas'&&i.k!=='d')return false;
  if(V.fdisc||V.ftop){var t=infoTop(i.x.topico_id,null);if(V.fdisc&&t.disc!==V.fdisc)return false;if(V.ftop&&t.top!==V.ftop)return false}
  return true;
 }).sort(function(a,b){return a.x.ts<b.x.ts?1:-1});
 return f+(l.length?l.map(function(i){return i.k==='f'?cardFalada(i.x):cardDuvida(i.x)}).join(''):vazio(itens.length?'Nada neste filtro.':'Nada ainda. Quando você falar a resposta de um cartão ou tirar uma dúvida, a transcrição, a avaliação e a resposta da IA ficam guardadas aqui.'));
}

/* ---------- Página ---------- */
function pagina(){
 if(!H.kick){H.kick=true;setTimeout(function(){sincronizar(false)},30)}
 var M=modelo(),corpo=null;
 if(V.sel){
  if(V.sel.k==='missao')corpo=detMissao(M,V.sel.id);
  else if(V.sel.k==='avulso')corpo=detAvulso(M,V.sel.id);
  else if(V.sel.k==='red')corpo=detRed(M,V.sel.id);
  if(!corpo){V.sel=null}
 }
 var rede='<p class="src hx-rede" id="hx-rede" role="status">'+esc(H.rede||'')+(H.rede&&!H.buscando?' ':'')+(!H.buscando&&H.rede?'<button type="button" class="btn ghost" data-hx="resync">Buscar tudo de novo</button>':'')+'</p>';
 if(corpo)return '<div class="page hx">'+corpo+'</div>';
 return '<div class="page hx"><header class="page-head"><div><p class="eyebrow">Registro</p><h1 class="h1">Histórico</h1></div></header><p class="muted">Tudo o que você respondeu e o que o sistema produziu, guardado neste aparelho e no servidor. Toque em um dia para reabrir o mapa, as respostas e os erros.</p>'+cabecalho(M)+(V.aba==='redacoes'?listaRed(M):V.aba==='voz'?listaVoz(M):listaDias(M))+rede+'</div>';
}

/* ---------- Eventos de interface ---------- */
document.addEventListener('click',function(ev){
 var t=ev.target.closest&&ev.target.closest('[data-hx]');if(!t)return;
 var a=t.dataset.hx,v=t.dataset.hv,keep=true;
 if(a==='aba'){V.aba=v;V.ftipo='todos';V.fdisc='';V.ftop=''}
 else if(a==='tipo'){V.ftipo=v}
 else if(a==='missao'){V.sel={k:'missao',id:v};V.msub='mapa';keep=false}
 else if(a==='avulso'){V.sel={k:'avulso',id:v};keep=false}
 else if(a==='red'){V.sel={k:'red',id:v};V.rsub='';V.vers='';keep=false}
 else if(a==='voltar'){V.sel=null;keep=false}
 else if(a==='msub'){V.msub=v}
 else if(a==='rsub'){V.rsub=v}
 else if(a==='versao'){V.vers=v}
 else if(a==='vmodo'){V.vmodo=v}
 else if(a==='vsel'){V.vsel=v}
 else if(a==='resync'){sincronizar(true);return}
 else return;
 rerender(keep);
});
document.addEventListener('change',function(ev){
 var t=ev.target;
 if(t.id==='hx-disc'){V.fdisc=t.value;V.ftop='';rerender(true)}
 else if(t.id==='hx-top'){V.ftop=t.value;rerender(true)}
});

window.HIST={enriquecer:enriquecer,observar:observar,pagina:pagina,sincronizar:sincronizar,modelo:modelo,estado:H,vista:V};
})();
