/* Leitura gradual pela IA ("Ler com a IA"). Depois que o usuário toca uma vez no botão (S.ler.ativo), o app lê o material pouco a pouco,
   uma janela de uns 10 mil caracteres por vez, e gera para cada janela, nesta ordem: (a) o mapa, (b) os cartões, (c) as questões.
   O mapa de cada janela fica no store "materiais" (IndexedDB) e sobe como evento mapa_gerado. Quando todas as janelas de um arquivo
   estão prontas, o arquivo vira lido. Roda só com o app aberto e com rede. O ritmo é controlado por auto.js (CONFIG), sem teto diário.
   Questões: delega a window.QB.gerarJanela({tid,j,trechos,disciplina,topico,evitar}), se existir (feature-detect). */
(function(){
'use strict';
var X=null,hooks=null,CFG={},M={},emAula={},carregou=null,R=vazio(),wl=null,querWake=false,pulos={},ultimaAt=0,sigCard='';
/* Piloto da regra nova (pontos centrais): enquanto ligado, a leitura em segundo plano só prepara as partes das missões de hoje e de amanhã
   (e as próximas duas do plano). Desligar depois que o Gabriel aprovar a parte 1, para regerar o resto. */
var PILOTO=true;
// Questões e cartões que já existem numa parte (gerados com o corte antigo) contam como feitos: só as lacunas por ponto são geradas.
// O que já existe na parte (ligado pela citação) é aproveitado: com isto, a parte não gera de novo. Questões: a meta do banco por parte (reserva para as consolidações).
var HERDA={cartoes:3,questoes:18};
function vazio(){return {ativo:false,total:0,feitas:0,cartoes:0,arqLidos:0,arqAguard:0,arqSemTopico:0,semTexto:0,pronto:false}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function ativo(){var l=X&&X.S.ler;return !!(l&&l.ativo)}
function qb(){return (window.QB&&typeof window.QB.gerarJanela==='function')?window.QB:null}
function chaveJanela(J,i){var j=J.js[i];return J.tudo[j[0]].id+'..'+J.tudo[j[1]-1].id+'#'+(j[1]-j[0])}
function mid(tid,chave){return tid+'|'+chave}
function carregar(){
 if(!carregou)carregou=DB.pronto.then(function(){return DB.col('materiais').todos()}).then(function(l){l.forEach(function(m){M[m.id]=m})}).catch(function(){});
 return carregou;
}
function material(tid,chave){return M[mid(tid,chave)]||null}
function guardar(m){M[m.id]=m;return DB.col('materiais').put(m).then(function(){return sinalizar(m)})}
function sig(m){return (m.cartoes?'1':'0')+(m.questoes?'1':'0')+':'+(m.n_cartoes||0)}
// Sobe a marca "cartões e/ou questões desta janela já foram gerados" (evento material_flags): é o que impede outro aparelho de gerar de novo.
function sinalizar(m){
 if(!X||!(m.cartoes||m.questoes)||m.fl_sig===sig(m))return Promise.resolve();
 m.fl_sig=sig(m);
 return DB.col('materiais').put(m).then(function(){
  return X.emit('material_flags',{id:m.id,topico_id:m.topico_id,janela:m.janela,chave:m.chave,total_janelas:m.total_janelas,cartoes:!!m.cartoes,questoes:!!m.questoes,n_cartoes:m.n_cartoes||0});
 });
}
// Materiais gerados antes desta versão (ou com marca ainda não enviada) sobem uma vez.
function reenviarMarcas(){
 return carregar().then(function(){return Object.keys(M).reduce(function(p,k){return p.then(function(){return sinalizar(M[k])})},Promise.resolve())});
}
// Sincronização entre aparelhos: o que veio do servidor entra sem evento. fundir(local,linha) -> {m,mudou} (sincronia.js).
function materialPorId(id){return M[id]||null}
function aplicarRemoto(ls,fundir){
 var mud=[];
 ls.forEach(function(l){var r=fundir(M[l.id]||null,l);if(r.mudou){M[l.id]=r.m;mud.push(r.m)}});
 return mud.length?DB.col('materiais').putVarios(mud).then(function(){return mud.length}):Promise.resolve(0);
}
/* ---------- Pontos centrais e índice (pontos.js) ---------- */
function versao(){return window.PONTOS?PONTOS.CONFIG.VERSAO:0}
// O mapa só vale se foi gerado com a regra atual (cobertura conferida dos pontos centrais).
function mapaOk(m){return !!(m&&m.mapa&&window.PONTOS&&m.mapa.v===versao())}
function anterior(J,k){return J&&J.ant?J.ant[k]||null:null}
function pontosDe(J,k){J.pts=J.pts||{};if(!J.pts[k]){var j=J.js[k];J.pts[k]=PONTOS.extrair(J.tudo.slice(j[0],j[1]),anterior(J,k))}return J.pts[k]}
function cobertos(m){return mapaOk(m)?(PONTOS.cobertosDe(m.mapa)||[]):null}
// Trechos para gerar cartões e questões: só o texto dos pontos que o mapa cobriu (sem mapa novo, a parte inteira).
function trechosPara(J,k,m,lista){var c=cobertos(m);return c&&c.length?PONTOS.trechosDosPontos(pontosDe(J,k),c,lista):lista}
function textoCoberto(J,k,m){var c=cobertos(m)||[];return pontosDe(J,k).filter(function(p){return c.indexOf(p.id)>=0}).map(function(p){return p.titulo+'\n'+p.texto}).join('\n')}
function familiasPara(tid,J,k,m){var t=CONT.topico(tid);return (window.CALC&&CALC.familiasDoTexto)?CALC.familiasDoTexto(tid,t?t.nome:'',textoCoberto(J,k,m)):[]}
/* Onde está cada questão e cada cartão do tópico: {k (parte), p (ponto central ou null)}, pela citação literal.
   Questão: pelo trecho de origem; cartão: pelo nome do arquivo. Refeito quando muda o número de itens ou o corte. */
var IDX={};
function indice(tid,J){
 var cs=SRS.todos().filter(function(c){return c.topico_id===tid}),qs=qb()&&window.QB.todas?window.QB.todas().filter(function(q){return q.topico_id===tid&&q.origem!=='calculo'}):[];
 var sig=J.js.length+'|'+J.tudo.length+'|'+cs.length+'|'+qs.length;
 var I=IDX[tid];if(I&&I.sig===sig&&I.J===J)return I;
 var porTrecho={},porArq={};
 J.js.forEach(function(j,k){for(var i=j[0];i<j[1];i++){porTrecho[J.tudo[i].id]=k;var a=J.tudo[i].arquivo;porArq[a]=porArq[a]||[];if(porArq[a].indexOf(k)<0)porArq[a].push(k)}});
 function acha(ks,cit){for(var x=0;x<ks.length;x++){var p=PONTOS.localizar(pontosDe(J,ks[x]),cit);if(p)return {k:ks[x],p:p}}return null}
 var pos={};
 qs.forEach(function(q){var f=q.fonte||{},cit=f.citacao;if(!cit)return;var k=porTrecho[f.trecho],r=k!==undefined?acha([k],cit):null;if(!r)r=acha(porArq[f.arquivo]||[],cit);if(!r&&k!==undefined)r={k:k,p:null};if(r)pos[q.id]=r});
 cs.forEach(function(c){var f=c.fonte||{},cit=f.citacao;if(!cit)return;var r=acha(porArq[f.arquivo]||[],cit);if(r)pos[c.id]=r});
 I=IDX[tid]={sig:sig,J:J,pos:pos};return I;
}
// Quantos cartões e questões (de IA) já existem na parte k, no total e por ponto.
function contagem(tid,J,k){
 var I=indice(tid,J),r={cartoes:0,questoes:0,por:{}};
 Object.keys(I.pos).forEach(function(id){var x=I.pos[id];if(x.k!==k)return;var ehQ=!!(qb()&&window.QB.get&&window.QB.get(id));if(ehQ)r.questoes++;else r.cartoes++;if(x.p){var o=r.por[x.p]||(r.por[x.p]={c:0,q:0});if(ehQ)o.q++;else o.c++}});
 return r;
}
/* Cartões novos que podem entrar numa sessão: os da parte de hoje e os das partes já estudadas. Quando a parte tem mapa da regra
   atual (com os pontos cobertos), só os cartões dos pontos que o mapa ensinou. Cartão de parte ainda não estudada espera.
   Sem como localizar (índice ainda não montado, citação não achada, mapa antigo), vale a regra antiga: o cartão entra. */
function liberadosNovos(){
 var S=X.S,m=S.miss,hoje={},IXs={};
 function idx(tid){if(tid in IXs)return IXs[tid];var I=IDX[tid];if(I){IXs[tid]=indice(tid,I.J);return IXs[tid]}X.janelasDe(tid).then(function(J){indice(tid,J)}).catch(function(){});return IXs[tid]=null}
 function ok(c){
  var tid=c.topico_id,I=idx(tid);
  if(!I)return true;
  var x=I.pos[c.id];if(!x)return true;
  var e=null;
  if(m&&m.tid===tid&&x.k===m.j)e=m;
  else{var mp=S.mapas&&S.mapas[tid];e=mp&&mp[x.k];if(!e)return false}
  var cb=window.PONTOS&&PONTOS.cobertosDe(e.mapa);
  var r=!cb||!x.p||cb.indexOf(x.p)>=0;
  if(r&&e===m)hoje[c.id]=1;
  return r;
 }
 return {hoje:hoje,ok:ok};
}
function sigLac(m){return mapaOk(m)?(m.mapa.titulo+'|'+((m.mapa.cob&&m.mapa.cob.cobertos)||0)+'|'+m.mapa.caixas.length):''}
function cartoesOk(tid,J,k,m){return !!(m&&m.cartoes)||contagem(tid,J,k).cartoes>=HERDA.cartoes}
function questoesOk(tid,J,k,m){return !qb()||!!(m&&m.questoes)||contagem(tid,J,k).questoes>=HERDA.questoes}
// Uma janela está pronta quando tem o mapa da regra atual, cartões, questões (havendo gerador) e as lacunas por ponto conferidas.
function completa(tid,J,k){var m=material(tid,chaveJanela(J,k));return !!(mapaOk(m)&&cartoesOk(tid,J,k,m)&&questoesOk(tid,J,k,m)&&m.lacunas===sigLac(m))}
// Aula guiada: melhor esforço. Não entra em completa(): sem aula a janela continua válida e o dia segue só com o mapa.
// Só se gera para parte ainda não estudada (as já estudadas não ganham aula) e no máximo 2 tentativas com falha de conteúdo.
function aulaAtiva(){return !!(window.AULA&&typeof window.AULA.valida==='function')}
function estudada(tid,k){var mp=X&&X.S&&X.S.mapas&&X.S.mapas[tid];return !!(mp&&mp[k])}
function querAula(tid,J,k){
 if(!aulaAtiva())return false;
 var m=material(tid,chaveJanela(J,k));
 if(!mapaOk(m))return false;   // a aula ensina os pontos que o mapa cobriu: vem depois dele
 if(m&&m.aula&&m.aula.versao>=2)return false;
 if(m&&(m.aula_n||0)>=2)return false;
 return !estudada(tid,k);
}
function faltam(tid,J,k){
 var m=material(tid,chaveJanela(J,k)),p=[];
 if(!mapaOk(m))p.push('mapa');
 if(!cartoesOk(tid,J,k,m))p.push('cartoes');
 if(!questoesOk(tid,J,k,m))p.push('questoes');
 if(!mapaOk(m)||m.lacunas!==sigLac(m))p.push('lacunas');
 if(mapaOk(m)?querAula(tid,J,k):(aulaAtiva()&&!(m&&m.aula&&m.aula.versao>=2)&&!(m&&(m.aula_n||0)>=2)&&!estudada(tid,k)))p.push('aula');
 return p;
}

/* ---------- Mapa guardado ---------- */
function novoMaterial(tid,J,k){var chave=chaveJanela(J,k);return {id:mid(tid,chave),topico_id:tid,janela:k,chave:chave,total_janelas:J.js.length,mapa:null,cartoes:false,questoes:false,estado:'parcial'}}
function guardarMapa(m,mapa,modelo){
 var t=CONT.topico(m.topico_id),d=t&&CONT.disciplina(t.disciplina_id);
 m.mapa=mapa;m.modelo=modelo||null;m.mapa_estado='ok';m.em=new Date().toISOString();
 return guardar(m).then(function(){
  return X.emit('mapa_gerado',{id:m.id,topico_id:m.topico_id,janela:m.janela,chave:m.chave,total_janelas:m.total_janelas,disciplina:d?d.nome:null,topico:t?t.nome:null,mapa:mapa,modelo:m.modelo,em:m.em});
 });
}
// A missão do dia gerou o mapa na hora (não havia pré-gerado): guarda também, para a leitura não refazer.
function guardarMapaMissao(tid,J,k,mapa,modelo){
 return carregar().then(function(){
  var m=material(tid,chaveJanela(J,k))||novoMaterial(tid,J,k);
  if(mapaOk(m))return m;
  return guardarMapa(m,mapa,modelo).then(function(){return m});
 });
}
function mapaDe(tid,J,k){var m=material(tid,chaveJanela(J,k));return mapaOk(m)?m:null}
function aulaDe(tid,J,k){var m=material(tid,chaveJanela(J,k));return m&&m.aula&&m.aula.versao>=2&&aulaAtiva()&&AULA.valida(m.aula)?m.aula:null}

/* ---------- Aula guiada ---------- */
// Pede a aula da janela k ao servidor e guarda no MESMO registro de materiais (campo aula). Chamadas simultâneas da mesma janela
// (leitura em segundo plano e missão do dia) compartilham a mesma promessa. Resolve {ok,aula} ou {ok:false,erro}.
// Falha de rede ou de token nunca conta tentativa; falha de conteúdo (aula insuficiente, JSON ruim) conta, no máximo 2.
function gerarAula(tid,J,k,opc){
 opc=opc||{};
 var t=CONT.topico(tid),d=t&&CONT.disciplina(t.disciplina_id);
 if(!t||!d||!J||!J.js[k])return Promise.resolve({ok:false,erro:'sem_topico'});
 var chave=chaveJanela(J,k),id=mid(tid,chave);
 if(emAula[id])return emAula[id];
 var j=J.js[k],lista=J.tudo.slice(j[0],j[1]),n=J.js.length;
 emAula[id]=carregar().then(function(){
  var m=material(tid,chave)||novoMaterial(tid,J,k);
  if(m.aula&&m.aula.versao>=2&&aulaAtiva()&&AULA.valida(m.aula))return {ok:true,aula:m.aula};
  var cb=cobertos(m);
  return X.iaChamar({acao:'aula',disciplina:d.nome,topico:t.nome,trechos:lista,parte:{n:k+1,total:n},evitar:existentes(tid),anterior:anterior(J,k),pontos:cb&&cb.length?cb:undefined},'/api/missao').then(function(r){
   // O registro é lido de novo DEPOIS da chamada: o mapa (da leitura ou da missão) pode ter sido guardado enquanto a aula era gerada,
   // e gravar o objeto antigo apagaria o mapa (atualização perdida).
   m=material(tid,chave)||m;
   if(r&&r.ok&&r.aula&&aulaAtiva()&&AULA.valida(r.aula)){
    m.aula=r.aula;m.aula_modelo=r.modelo||null;m.aula_em=new Date().toISOString();
    return guardar(m).then(function(){
     return X.emit('aula_gerada',{id:m.id,topico_id:tid,janela:k,chave:chave,total_janelas:n,disciplina:d.nome,topico:t.nome,aula:m.aula,modelo:m.aula_modelo,em:m.aula_em});
    }).then(function(){return {ok:true,aula:m.aula}});
   }
   var transitorio=!!(r&&(r.erro==='rede'||r.erro==='nao_autorizado'||r.erro==='sem_token'||r.erro==='sem_modelos'));
   // registra o motivo da falha (fica no histórico de eventos, para calibrar a aula com a IA real)
   if(!transitorio)X.emit('aula_falhou',{topico_id:tid,janela:k,chave:chave,erro:(r&&r.erro)||'resposta_invalida',mensagem:String((r&&r.mensagem)||'').slice(0,400)});
   if(!transitorio&&!opc.semContar){m.aula_n=(m.aula_n||0)+1;return guardar(m).then(function(){return {ok:false,erro:(r&&r.erro)||'falha'}})}
   return {ok:false,erro:(r&&r.erro)||'falha'};
  });
 }).catch(function(){return {ok:false,erro:'falha'}}).then(function(r){delete emAula[id];return r});
 return emAula[id];
}

/* ---------- Cartões ---------- */
function existentes(tid){
 var S=X.S,outros=[],doTopico=[],q=[];
 SRS.todos().forEach(function(c){(c.topico_id===tid?doTopico:outros).push(c.frente)});
 try{if(qb()&&typeof window.QB.enunciados==='function')q=window.QB.enunciados(tid)||[]}catch(e){}
 return outros.concat(S.cartRem||[],q.map(String),doTopico,S.vistos[tid]||[]).slice(-300);
}
function evitarQuestoes(tid){
 var S=X.S,l=[];
 SRS.todos().forEach(function(c){if(c.topico_id===tid)l.push(c.frente)});
 return l.concat(S.cartRem||[]).slice(-300);
}
function adicionarCartoes(tid,cartoes){
 var S=X.S,t=CONT.topico(tid),d=t&&CONT.disciplina(t.disciplina_id),ja={},rem=(S.cartRem||[]);
 SRS.todos().forEach(function(c){ja[X.normT(c.frente)]=1});rem.forEach(function(f){ja[f]=1});
 var n=0;
 return cartoes.reduce(function(p,c){
  return p.then(function(){
   var f=String(c.frente||'').trim(),v=String(c.verso||'').trim(),nf=X.normT(f);
   if(!f||!v||ja[nf])return;
   ja[nf]=1;var id=X.uuid();
   return SRS.adicionar({id:id,disciplina:d?d.nome:'Sem disciplina',topico:t?t.nome:null,topico_id:tid,frente:f,verso:v,fonte:{arquivo:c.arquivo,pagina:c.pagina,citacao:c.citacao}}).then(function(){n++;X.emit('cartao_criado',{id:id,topico_id:tid,origem:'ia'})});
  });
 },Promise.resolve()).then(function(){return n});
}

/* ---------- Escolha da próxima janela ---------- */
function pulada(chave){var p=pulos[chave];return !!(p&&p.n>=3)}
// Primeiro as janelas da missão de hoje e de amanhã, depois os tópicos na ordem do catálogo (a etapa do plano refina isto).
function proximo(){
 // carrega as janelas de todos os tópicos (ficam em cache) para a ordem do plano poder ser calculada
 return Promise.all(X.topicosComTexto().map(function(o){return X.janelasDe(o.tid).catch(function(){})})).then(proximoNaOrdem);
}
function proximoNaOrdem(){
 var S=X.S,fila=[];
 [S.done?null:S.miss,S.prox].forEach(function(m){if(m&&m.tid&&m.tid!==CONT.SEM_TOPICO)fila.push({tid:m.tid,j:m.j,urgente:true})});
 var plano=X.ordemPlano?X.ordemPlano():null;   // a ordem do plano do dia (hoje, amanhã, núcleo por peso, resto); sem ela vale a ordem do catálogo
 (plano||[]).slice(0,PILOTO?2:Infinity).forEach(function(o){if(o.tid!==CONT.SEM_TOPICO)fila.push({tid:o.tid,j:o.j,plano:true})});
 if(!PILOTO)X.topicosComTexto().forEach(function(o){if(o.tid!==CONT.SEM_TOPICO)fila.push({tid:o.tid})});
 function acha(i){
  if(i>=fila.length)return Promise.resolve(null);
  var it=fila[i];
  if(!CONT.topico(it.tid))return acha(i+1);
  return X.janelasDe(it.tid).then(function(J){
   if(!J.js.length)return acha(i+1);
   var ks=(it.urgente||it.plano)?[Math.min(it.j,J.js.length-1)]:J.js.map(function(_,k){return k});
   for(var n=0;n<ks.length;n++){
    var k=ks[n],p=faltam(it.tid,J,k);
    if(p.length&&!pulada(chaveJanela(J,k)))return {tid:it.tid,idx:k,J:J,chave:chaveJanela(J,k),passos:p,urgente:!!it.urgente};
   }
   return acha(i+1);
  });
 }
 return carregar().then(function(){return acha(0)});
}
function haTrabalho(){return proximo().then(function(w){return !!w})}

/* ---------- Uma janela: mapa, cartões, questões ---------- */
function processar(w){
 var t=CONT.topico(w.tid),d=t&&CONT.disciplina(t.disciplina_id);
 if(!t||!d)return Promise.resolve(false);
 var j=w.J.js[w.idx],lista=w.J.tudo.slice(j[0],j[1]),n=w.J.js.length;
 var m=material(w.tid,w.chave)||novoMaterial(w.tid,w.J,w.idx);
 var falhou=null,fez=false;
 function marca(r){if(!falhou)falhou=r||{ok:false,erro:'falha'}}
 function pMapa(){
  return X.iaChamar({acao:'mapa',disciplina:d.nome,topico:t.nome,trechos:lista,parte:{n:w.idx+1,total:n},anterior:anterior(w.J,w.idx)},'/api/missao').then(function(r){
   if(r&&r.ok&&r.mapa){fez=true;m=material(w.tid,w.chave)||m;return guardarMapa(m,r.mapa,r.modelo)}
   marca(r);
  });
 }
 function pCartoes(){
  if(cartoesOk(w.tid,w.J,w.idx,material(w.tid,w.chave)))return;
  m=material(w.tid,w.chave)||m;
  return X.iaChamar({acao:'cartoes',disciplina:d.nome,topico:t.nome,trechos:trechosPara(w.J,w.idx,m,lista),existentes:existentes(w.tid),quantidade:CFG.CARTOES_POR_JANELA||8},'/api/gerar').then(function(r){
   if(!(r&&r.ok)){marca(r);return}
   return adicionarCartoes(w.tid,r.cartoes||[]).then(function(k){m=material(w.tid,w.chave)||m;m.cartoes=true;m.n_cartoes=(m.n_cartoes||0)+k;fez=true;return guardar(m)});
  });
 }
 function pQuestoes(){
  var q=qb();if(!q)return;
  if(questoesOk(w.tid,w.J,w.idx,material(w.tid,w.chave)))return;
  return Promise.resolve().then(function(){
   m=material(w.tid,w.chave)||m;
   var ja=contagem(w.tid,w.J,w.idx).questoes;   // completa a meta contando as que já existem na parte
   return q.gerarJanela({tid:w.tid,j:w.idx,chave:w.chave,trechos:trechosPara(w.J,w.idx,m,lista),disciplina:d.nome,topico:t.nome,evitar:evitarQuestoes(w.tid),familias:mapaOk(m)?familiasPara(w.tid,w.J,w.idx,m):undefined,meta:Math.max(4,HERDA.questoes-ja)});
  }).then(function(r){
   if(r&&r.ok===false){marca(r);return}
   m=material(w.tid,w.chave)||m;m.questoes=true;fez=true;return guardar(m);
  },function(e){marca({ok:false,erro:'falha',mensagem:String((e&&e.message)||'falha')})});
 }
 // Lacunas: ponto coberto pelo mapa sem nenhum cartão ou sem nenhuma questão ganha os seus (gerados só com o texto do ponto).
 function pLacunas(){
  m=material(w.tid,w.chave)||m;
  if(!mapaOk(m)||m.lacunas===sigLac(m))return;
  var c=cobertos(m)||[],ct=contagem(w.tid,w.J,w.idx),pts=pontosDe(w.J,w.idx),q=qb(),deuErro=false;
  var semC=c.filter(function(id){return !(ct.por[id]&&ct.por[id].c)}),semQ=c.filter(function(id){return !(ct.por[id]&&ct.por[id].q)});
  var seq=Promise.resolve();
  if(semC.length)seq=seq.then(function(){
   return X.iaChamar({acao:'cartoes',disciplina:d.nome,topico:t.nome,trechos:PONTOS.trechosDosPontos(pts,semC,lista),existentes:existentes(w.tid),quantidade:Math.min(8,Math.max(3,2*semC.length))},'/api/gerar').then(function(r){
    if(!(r&&r.ok)){deuErro=true;marca(r);return}
    return adicionarCartoes(w.tid,r.cartoes||[]).then(function(k){m=material(w.tid,w.chave)||m;m.n_cartoes=(m.n_cartoes||0)+k;fez=true});
   });
  });
  if(semQ.length&&q)seq=seq.then(function(){
   return q.gerarJanela({tid:w.tid,j:w.idx,chave:w.chave+'#lac',janela:w.chave+'#lac',trechos:PONTOS.trechosDosPontos(pts,semQ,lista),disciplina:d.nome,topico:t.nome,evitar:evitarQuestoes(w.tid),meta:Math.min(12,2*semQ.length),semCalc:true}).then(function(r){
    if(r&&r.ok===false){deuErro=true;marca(r)}else fez=true;
   });
  });
  return seq.then(function(){
   if(deuErro)return;
   m=material(w.tid,w.chave)||m;m.lacunas=sigLac(m);return guardar(m);
  });
 }
 function pAula(){
  return gerarAula(w.tid,w.J,w.idx).then(function(r){
   fez=true;
   // melhor esforço: falha de conteúdo nunca entra em falhou; só rede e token pedem espera (evita laço apertado)
   if(r&&!r.ok&&(r.erro==='rede'||r.erro==='nao_autorizado'))marca(r);
  });
 }
 // cartões e questões vêm do que o mapa cobriu: sem o mapa da regra atual, esperam (nada é gerado do texto inteiro)
 var p=w.passos,seq=Promise.resolve(),comMapa=function(f){return function(){if(mapaOk(material(w.tid,w.chave)))return f()}};
 if(p.indexOf('mapa')>=0)seq=seq.then(pMapa);
 if(p.indexOf('cartoes')>=0)seq=seq.then(comMapa(pCartoes));
 if(p.indexOf('questoes')>=0)seq=seq.then(comMapa(pQuestoes));
 if(p.indexOf('lacunas')>=0)seq=seq.then(pLacunas);
 if(p.indexOf('aula')>=0)seq=seq.then(function(){if(querAula(w.tid,w.J,w.idx))return pAula()});
 return seq.catch(function(e){marca({ok:false,erro:'falha',mensagem:String((e&&e.message)||'falha')})}).then(function(){
  var pl=pulos[w.chave]||(pulos[w.chave]={n:0});
  if(falhou){pl.n++;if(hooks)hooks.falha(falhou)}
  else{delete pulos[w.chave];if(hooks)hooks.sucesso()}
  X.save();
  var ok=!falhou;
  if(fez&&window.SINC)SINC.marcarGeracao();
  return (completa(w.tid,w.J,w.idx)?marcarLidos(w.tid,w.J):Promise.resolve()).then(function(){return atualizar()}).then(function(){return ok});
 });
}

/* ---------- Arquivos lidos ---------- */
function marcarLidos(tid,J){
 var por={};
 J.js.forEach(function(jj,k){
  var ok=completa(tid,J,k);
  for(var i=jj[0];i<jj[1];i++){var aid=J.tudo[i].id.split(':')[0];if(!(aid in por))por[aid]=true;if(!ok)por[aid]=false}
 });
 var ids=Object.keys(por).filter(function(a){return por[a]});
 // arquivo com texto mas sem trecho útil (só linhas em branco) não tem o que ler: conta como lido
 CONT.arquivosDe(tid).forEach(function(a){if(!a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'&&!(a.id in por)&&ids.indexOf(a.id)<0)ids.push(a.id)});
 return ids.reduce(function(p,id){return p.then(function(){return CONT.marcarLido(id)})},Promise.resolve());
}
function conferirLidos(){
 return carregar().then(function(){
  return X.topicosComTexto().filter(function(o){return o.tid!==CONT.SEM_TOPICO}).reduce(function(p,o){
   return p.then(function(){return X.janelasDe(o.tid).then(function(J){if(J.js.length&&J.js.every(function(_,k){return completa(o.tid,J,k)}))return marcarLidos(o.tid,J)})});
  },Promise.resolve());
 });
}

/* ---------- Progresso ---------- */
function atualizar(){
 if(!X)return Promise.resolve(R);
 return carregar().then(function(){
  var r=vazio();r.ativo=ativo();
  var tops=X.topicosComTexto().filter(function(o){return o.tid!==CONT.SEM_TOPICO});
  return tops.reduce(function(p,o){
   return p.then(function(){return X.janelasDe(o.tid).then(function(J){
    r.total+=J.js.length;
    for(var k=0;k<J.js.length;k++){if(completa(o.tid,J,k))r.feitas++}
   })});
  },Promise.resolve()).then(function(){
   CONT.todosArquivos().forEach(function(a){
    if(a.status==='extraindo')return;
    if(a.sem_texto||!a.total_trechos){r.semTexto++;return}
    if(a.topico_id===CONT.SEM_TOPICO)r.arqSemTopico++;
    else if(a.lido)r.arqLidos++;
    else r.arqAguard++;
   });
   r.cartoes=SRS.todos().length;r.pronto=true;
   R=r;ultimaAt=Date.now();
   mostrar();return r;
  });
 }).catch(function(){return R});
}
function fase(r){
 if(!r.pronto)return 'x';
 if(r.arqAguard+r.arqSemTopico>0)return r.ativo?'lendo':'aguarda';
 if(r.ativo&&r.total>0)return r.feitas<r.total?'lendo':'pronto';
 return r.arqLidos?'lido':'vazio';
}
function textoProg(r){
 r=r||R;
 var s='Lendo: '+r.feitas+' de '+r.total+(r.total===1?' parte':' partes')+' · '+r.cartoes+(r.cartoes===1?' cartão':' cartões');
 if(r.arqSemTopico)s+=' · '+r.arqSemTopico+(r.arqSemTopico===1?' arquivo para organizar':' arquivos para organizar');
 return s;
}
function mostrar(){
 var e=document.getElementById('leit-prog');
 if(e)e.textContent=textoProg(R);
 var b=document.getElementById('leit-bar');
 if(b)b.style.width=(R.total?Math.round(R.feitas/R.total*100):0)+'%';
 var s=fase(R)+'|'+R.arqAguard+'|'+R.arqSemTopico+'|'+R.ativo+'|'+R.total;
 if(s!==sigCard){var antes=sigCard;sigCard=s;if(antes&&X&&X.rerender)X.rerender()}
}
// Chamado ao desenhar Início e Edital: recalcula se o resumo está velho.
function tocar(){if(X&&Date.now()-ultimaAt>1500)atualizar()}

/* ---------- Estado e botão ---------- */
function ligar(){
 if(!X)return;
 var S=X.S;S.ler={ativo:true,desde:(S.ler&&S.ler.desde)||new Date().toISOString()};
 pulos={};
 X.save();atualizar();if(window.AUTO)AUTO.tick(300);
 if(X.rerender)X.rerender();
}
function pausar(){
 if(!X||!X.S.ler)return;
 X.S.ler.ativo=false;X.save();wake(false);atualizar();
 if(X.rerender)X.rerender();
}
function motivoEspera(){
 if(!X||!ativo())return '';
 if(!navigator.onLine)return 'Sem rede. A leitura continua sozinha quando a conexão voltar.';
 if(X.IA.est&&!X.iaPronta())return X.IA.est.configurado?'Para ler com a IA, escolha os dois modelos em Ajustes.':'Para ler com a IA, cadastre o token e os modelos em Ajustes.';
 return '';
}
function cardHtml(ic){
 if(!X)return '';
 var r=R,f=fase(r);
 if(f==='x'||f==='vazio'||f==='lido')return '';
 var partes=Math.max(0,r.total-r.feitas),arq=r.arqAguard+r.arqSemTopico;
 var resumoArq=arq+(arq===1?' arquivo aguardando':' arquivos aguardando')+' leitura'+(partes?', cerca de '+partes+(partes===1?' parte':' partes'):'');
 if(f==='aguarda'){
  var desde=X.S.ler&&X.S.ler.desde;
  return '<section class="card leit" id="leit"><div class="card-h"><div><p class="eyebrow">Material importado</p><h2 class="h2">Ler com a IA</h2></div><span class="chip warn">Aguardando leitura</span></div>'+
   '<p>'+esc(resumoArq)+'. Com um toque, a IA lê pouco a pouco, em segundo plano, e gera os mapas, os cartões e as questões de cada parte.</p>'+
   '<div class="reg-a" style="margin-top:12px"><button class="btn primary big" type="button" id="leit-ligar">'+(ic?ic('play'):'')+(desde?'Continuar a leitura':'Ler com a IA')+'</button></div>'+
   '<p class="src">A leitura só avança com o app aberto e com rede. Ao fechar, ela retoma sozinha na próxima abertura. Deixe a tela ligada enquanto lê: o app pede ao aparelho para não dormir.</p></section>';
 }
 var motivo=motivoEspera(),pronto=f==='pronto';
 return '<section class="card leit" id="leit"><div class="card-h"><div><p class="eyebrow">Leitura pela IA</p><h2 class="h2">'+(pronto?'Leitura concluída':'Lendo seu material')+'</h2></div><span class="chip '+(pronto?'ok':(motivo?'warn':'blue'))+'">'+(pronto?'Pronto':(motivo?'Em espera':'Em andamento'))+'</span></div>'+
  '<p id="leit-prog" role="status" aria-live="polite">'+esc(pronto?'Lidas: '+r.feitas+' de '+r.total+(r.total===1?' parte':' partes')+' · '+r.cartoes+(r.cartoes===1?' cartão':' cartões'):textoProg(r))+'</p>'+
  '<div class="bar" style="margin-top:8px"><i id="leit-bar" style="width:'+(r.total?Math.round(r.feitas/r.total*100):0)+'%"></i></div>'+
  (motivo?'<p class="src" id="leit-motivo">'+esc(motivo)+'</p>':'')+
  (pronto?'':'<div class="reg-a" style="margin-top:12px"><button class="btn ghost" type="button" id="leit-pausar">Pausar a leitura</button></div><p class="src">A leitura só avança com o app aberto e com rede. Ao fechar, ela retoma sozinha na próxima abertura.</p>')+'</section>';
}

/* ---------- Tela ligada enquanto lê ---------- */
function wake(on){
 querWake=!!on;
 try{
  if(!('wakeLock' in navigator))return;
  if(on&&!wl&&document.visibilityState==='visible'){
   navigator.wakeLock.request('screen').then(function(l){wl=l;window.__wakeLock=l;l.addEventListener('release',function(){if(wl===l)wl=null})}).catch(function(){});
  }else if(!on&&wl){try{wl.release()}catch(e){}wl=null}
 }catch(e){}
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&querWake)wake(true)});

function iniciar(ponte,h,cfg){X=ponte;hooks=h;CFG=cfg||{};carregar().then(function(){return reenviarMarcas()}).then(function(){return atualizar()}).then(function(){return conferirLidos()})}

window.LEIT={iniciar:iniciar,ligar:ligar,pausar:pausar,ativo:ativo,proximo:proximo,haTrabalho:haTrabalho,processar:processar,atualizar:atualizar,tocar:tocar,estado:function(){return R},fase:function(){return fase(R)},
 cardHtml:cardHtml,textoProg:textoProg,motivoEspera:motivoEspera,wake:wake,carregar:carregar,material:material,mapaDe:mapaDe,aulaDe:aulaDe,gerarAula:gerarAula,querAula:querAula,guardarMapaMissao:guardarMapaMissao,chaveJanela:chaveJanela,adicionarCartoes:adicionarCartoes,conferirLidos:conferirLidos,completa:completa,
 materialPorId:materialPorId,aplicarRemoto:aplicarRemoto,reenviarMarcas:reenviarMarcas,
 mapaOk:mapaOk,pontosDe:pontosDe,liberadosNovos:liberadosNovos,anterior:anterior,indice:indice,contagem:contagem,cobertos:cobertos,trechosPara:trechosPara,familiasPara:familiasPara,textoCoberto:textoCoberto,
 piloto:function(v){if(v!==undefined)PILOTO=!!v;return PILOTO},
 materiais:function(){return Object.keys(M).map(function(k){return M[k]})}};
})();
