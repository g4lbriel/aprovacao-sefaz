/* Automação do fluxo em segundo plano, ligada pelo botão "Ler com a IA" (S.ler.ativo).
   Enquanto não houver esse toque, nada aqui chama a IA: importar arquivos só guarda e extrai o texto.
   Depois do toque cuida de: classificar arquivo solto no tópico, ler o material pouco a pouco (mapa, cartões e questões de cada janela, em leitura.js)
   e preparar a missão do dia (e a do dia seguinte). Depende de pontes fornecidas por app.js (AUTO.iniciar(ponte)). */
(function(){
'use strict';
var CONFIG={
 CARTOES_POR_JANELA:8,        // pedido por chamada a /api/gerar
 CONCORRENCIA:2,              // chamadas de IA ao mesmo tempo (mapa e cartões da mesma janela); 1 deixa tudo em fila
 PAUSA_MS:1200,               // pausa curta entre uma janela e a próxima (sem teto diário: o limite é o ritmo)
 NOVOS_POR_MISSAO:12,         // cartões novos que entram na fila de estudo de uma missão (os de hoje primeiro)
 ESPERA_FALHA_MS:[60000,300000,900000,1800000], // espera depois de falhas seguidas da IA
 CONFIANCA_MIN:0.6,           // abaixo disso a classificação por IA não é aceita
 TENTATIVAS_CLASSIFICAR:3,
 TRECHOS_CLASSIFICAR:6,       // primeiros trechos do arquivo enviados para classificar
 TICK_MS:60000,
 REMOVIDOS_MAX:500
};
var motivoSinc='',timerEm=0,X=null,busyLeit=false,busyMissao=false,clsAtivo=false,timer=null,falha={n:0,ate:0},haTrabalho=false;
var STOP=/^(para|com|sobre|resumo|aula|aulas|parte|apostila|material|arquivo|capitulo|livro|prova|questoes|exercicios|nota|notas|texto|final|novo|versao)$/;

function pode(){return !!(navigator.onLine&&X&&X.tokenApp()&&X.iaPronta())}
function ativoLer(){return !!(X&&X.S.ler&&X.S.ler.ativo)}
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function tokens(s){return norm(s).split(' ').filter(function(w){return w.length>=4&&!STOP.test(w)})}
function parecido(a,b){return a===b||(a.length>=5&&b.length>=5&&(a.indexOf(b.slice(0,5))===0||b.indexOf(a.slice(0,5))===0))}
function avisar(){
 var e=document.getElementById('auto-st');if(e)e.textContent=texto();
}
function ocupado(){return busyLeit||busyMissao||clsAtivo||!!(window.QB&&QB.ocupado())}
function texto(){
 var st=window.SINC&&SINC.texto();if(st)return st;
 if(ativoLer()&&motivoSinc)return motivoSinc;
 if(clsAtivo)return 'Organizando os arquivos nos tópicos.';
 if(busyLeit)return 'Lendo com a IA em segundo plano.';
 if(!ativoLer())return '';
 var r=window.LEIT&&LEIT.estado(),pend=!!(r&&r.pronto&&(r.total>r.feitas||r.arqAguard+r.arqSemTopico>0));
 if(haTrabalho||pend){var mo=LEIT.motivoEspera();if(mo)return mo}
 if(haTrabalho&&falha.ate>Date.now())return 'A IA falhou há pouco. A leitura tenta de novo sozinha.';
 return '';
}
// Mantém sempre o agendamento mais próximo: um pedido de espera longa nunca atrasa outro que já estava marcado.
function agendar(ms){
 if(!X)return;
 var em=Date.now()+(ms==null?800:ms);
 if(timer&&timerEm<=em)return;
 clearTimeout(timer);timerEm=em;
 timer=setTimeout(function(){timer=null;tick()},Math.max(0,em-Date.now()));
}
function ocioso(){return !timer&&!ocupado()&&!(X&&X.UI.mprom)}

function registrarFalha(j){
 var f=j&&j.erro;
 if(f==='sem_token'||f==='sem_modelos'||f==='nao_autorizado'||f==='rede'){falha.ate=0;return}
 falha.n++;falha.ate=Date.now()+CONFIG.ESPERA_FALHA_MS[Math.min(falha.n-1,CONFIG.ESPERA_FALHA_MS.length-1)];
}
/* ---------- Leitura gradual (leitura.js): mapa, cartões e questões de cada janela ---------- */
function leitura(){
 if(busyLeit||!X)return Promise.resolve();
 if(!ativoLer()){haTrabalho=false;if(window.LEIT)LEIT.wake(false);avisar();return Promise.resolve()}
 if(X.UI.importando)return Promise.resolve();
 // Sincronização entre aparelhos (sincronia.js): espera trazer o que já existe e não disputa a leitura com outro aparelho que está gerando.
 motivoSinc=window.SINC?SINC.leituraBloqueada():'';
 if(motivoSinc){haTrabalho=true;LEIT.wake(false);avisar();agendar(CONFIG.TICK_MS);return Promise.resolve()}
 if(X.UI.mprom){agendar(1500);return Promise.resolve()}   // a missão está preparando o mesmo texto: espera, para não gerar duas vezes
 return LEIT.proximo().then(function(w){
  haTrabalho=!!w;
  if(!w){LEIT.wake(false);LEIT.conferirLidos();avisar();return}
  if(!pode()||Date.now()<falha.ate){LEIT.wake(false);avisar();return}
  busyLeit=true;LEIT.wake(true);avisar();
  return LEIT.processar(w).then(function(ok){
   busyLeit=false;avisar();
   // com a fila de estudo esperando cartões, atualiza a tela da sessão
   if(ok&&X.route()==='sessao'&&X.passoK()==='cards'&&!(X.S.cd.fila&&X.S.cd.fila.length))X.render(true);
   if(ok)agendar(CONFIG.PAUSA_MS);else if(falha.ate>Date.now())agendar(Math.min(falha.ate-Date.now()+500,CONFIG.TICK_MS*5));
  },function(){busyLeit=false;avisar()});
 }).catch(function(){busyLeit=false;avisar()});
}

/* ---------- Missão em segundo plano ---------- */
function missao(){
 var S=X.S;
 if(!ativoLer()||busyMissao||X.UI.mprom||(window.SINC&&SINC.ocupado()))return Promise.resolve();
 if(S.done){
  if(S.prox&&X.prontaDe(S.prox))return Promise.resolve();
  var mf=X.UI.pfalha;if(mf&&Date.now()<mf.ate)return Promise.resolve();
  if(!pode())return Promise.resolve();
  busyMissao=true;
  var pl=S.prox?Promise.resolve(S.prox):X.planejar();
  return pl.then(function(m){
   if(!m)return;
   S.prox=m;
   return X.preencherMissao(m,false).then(function(){
    if(X.prontaDe(m)){X.UI.pfalha=null}else{X.UI.pfalha={ate:Date.now()+CONFIG.ESPERA_FALHA_MS[0]}}
    X.save();
   });
  }).catch(function(){X.UI.pfalha={ate:Date.now()+CONFIG.ESPERA_FALHA_MS[0]}}).then(function(){busyMissao=false;avisar();agendar(500)});
 }
 if(!X.missPronta()){
  var u=X.UI.mfalha;if(u&&Date.now()<u.ate)return Promise.resolve();
  return X.prepararMissao({auto:true});
 }
 return Promise.resolve();
}

/* ---------- Classificação automática de arquivos ---------- */
function catalogo(){
 return CONT.discs().filter(function(d){return d.id!==CONT.SEM_DISC}).map(function(d){return {disciplina:d.n,topicos:d.t.map(function(t){return {id:t[3],nome:t[0]}})}}).filter(function(d){return d.topicos.length});
}
// Tópico mais provável só pelo nome do arquivo (todas as palavras do tópico precisam aparecer no nome).
function porNome(nome,cat){
 var base=String(nome||'').replace(/\.[a-z0-9]+$/i,''),tf=tokens(base),nf=norm(base),melhor=null;
 cat.forEach(function(d){d.topicos.forEach(function(t){
  var tt=tokens(t.nome);if(!tt.length)return;
  var achou=tt.filter(function(w){return tf.some(function(x){return parecido(x,w)})}).length;
  if(!achou)return;
  var forte=achou===tt.length||nf.indexOf(norm(t.nome))>=0,sc=achou/tt.length+(forte?1:0)+tt.length/100;
  if(!melhor||sc>melhor.sc)melhor={id:t.id,sc:sc,forte:forte,empate:false};
  else if(sc===melhor.sc)melhor.empate=true;
 })});
 // só vale quando o nome do arquivo cobre todas as palavras do tópico: palavra solta como "geral" não decide nada
 return melhor&&melhor.forte&&!melhor.empate?melhor:null;
}
function pendentes(){
 return CONT.arquivosDe(CONT.SEM_TOPICO).filter(function(a){return a.classif==='pendente'&&a.status!=='extraindo'});
}
function classificarUm(a){
 var cat=catalogo();
 function fim(como,tid,extra){
  if(tid)return CONT.moverArquivo(a.id,tid,como);
  var c={classif:como};if(extra)Object.keys(extra).forEach(function(k){c[k]=extra[k]});
  return CONT.atualizarArquivo(a.id,c);
 }
 if(!cat.length)return fim('final');
 var nm=porNome(a.nome,cat);
 if(a.sem_texto||!a.total_trechos){return nm?fim('nome',nm.id):fim('final')}
 if(!pode()){
  // sem rede, token ou modelos: só move se o nome for claro; senão espera a IA ficar possível
  return nm&&nm.forte?fim('nome',nm.id):Promise.resolve();
 }
 return CONT.trechosDe(a.id).then(function(l){
  var tr=l.filter(function(x){return String(x.texto).trim()}).slice(0,CONFIG.TRECHOS_CLASSIFICAR).map(function(x){return x.texto});
  if(!tr.length)return nm?fim('nome',nm.id):fim('final');
  return X.iaChamar({nome:a.nome,trechos:tr,catalogo:cat},'/api/classificar').then(function(r){
   if(r.ok){
    var ok=r.topico_id&&r.confianca>=CONFIG.CONFIANCA_MIN&&CONT.topico(r.topico_id);
    if(ok)return fim('ia',r.topico_id);
    return nm?fim('nome',nm.id):fim('final');
   }
   var n=(a.classif_n||0)+1;
   if(r.erro==='sem_token'||r.erro==='sem_modelos'||r.erro==='rede'||r.erro==='nao_autorizado')return nm&&nm.forte?fim('nome',nm.id):Promise.resolve();
   if(n>=CONFIG.TENTATIVAS_CLASSIFICAR)return nm?fim('nome',nm.id):fim('final');
   return CONT.atualizarArquivo(a.id,{classif_n:n});
  });
 });
}
function classificarPendentes(){
 if(clsAtivo||!ativoLer()||(X&&X.UI.importando))return Promise.resolve();
 var l=pendentes();if(!l.length)return Promise.resolve();
 clsAtivo=true;avisar();
 var travou=false;
 function um(i){
  if(i>=l.length)return;
  var antes=l[i].classif,n0=l[i].classif_n||0;
  return classificarUm(l[i]).catch(function(){}).then(function(){var a=CONT.arquivo(l[i].id);if(a&&a.classif==='pendente'&&(a.classif_n||0)===n0)travou=true}).then(function(){return um(i+1)});
 }
 return Promise.resolve(um(0)).then(function(){
  clsAtivo=false;avisar();
  X.rerender();
  var ainda=pendentes();
  if(ainda.length&&!travou)agendar(300);   // houve tentativa com falha: tenta de novo, até o limite de tentativas
  agendar(500);
 });
}

function rotuloClassif(a){
 var t=CONT.topico(a.topico_id),n=t?t.nome:'';
 if(a.status==='extraindo')return a.baixando?'Trazendo do outro aparelho':'Lendo o arquivo';
 if(a.topico_id===CONT.SEM_TOPICO)return a.classif==='pendente'?'Aguardando para organizar':'Sem tópico';
 return n+({ia:' (escolhido pela IA)',nome:' (pelo nome do arquivo)',manual:''}[a.classif]||'');
}

/* ---------- Migração e ciclo ---------- */
// Sugestões antigas que ficaram esperando aprovação passam direto para a fila de estudo.
function migrarPend(){
 var S=X.S;if(!S.pend||!S.pend.length)return Promise.resolve();
 var l=S.pend.splice(0,S.pend.length),porTopico={};
 l.forEach(function(p){(porTopico[p.topico_id]=porTopico[p.topico_id]||[]).push(p)});
 return Object.keys(porTopico).reduce(function(pr,tid){return pr.then(function(){return LEIT.adicionarCartoes(tid,porTopico[tid])})},Promise.resolve()).then(function(){X.save()});
}
function tick(){
 if(!X||X.UI.importando)return;
 X.virarDia();
 X.garantirIA().then(function(){
  return classificarPendentes();
 }).then(function(){
  if(clsAtivo)return;
  return Promise.all([missao(),leitura()]);
 }).catch(function(){}).then(avisar);
}
function arquivoPronto(){agendar(1200)}
function iniciar(ponte){
 X=ponte;
 LEIT.iniciar(ponte,{falha:registrarFalha,sucesso:function(){falha={n:0,ate:0}}},CONFIG);
 migrarPend().then(function(){agendar(600)});
 window.addEventListener('online',function(){falha={n:0,ate:0};if(X.UI.mfalha)X.UI.mfalha=null;agendar(300)});
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')agendar(500)});
 setInterval(function(){if(document.visibilityState==='visible')agendar(0)},CONFIG.TICK_MS);
}
// Cartões que entram na fila do estudo: revisões vencidas e uma quantidade limitada de novos, os do tópico de hoje primeiro.
// opts.modo 'novos': só os cartões novos (as revisões vêm do bloco de revisão da agenda); opts.limite: quantos novos (padrão NOVOS_POR_MISSAO).
function montarFila(tidHoje,opts){
 opts=opts||{};
 var v=SRS.vencidos(),rev=v.filter(function(c){return c.fsrs.reps>0}),nov=v.filter(function(c){return c.fsrs.reps===0});
 // cartão novo só entra se o ponto dele já foi ensinado (mapa de hoje ou de uma parte estudada): os de hoje primeiro
 var lib=window.LEIT&&LEIT.liberadosNovos?LEIT.liberadosNovos():null;
 if(lib)nov=nov.filter(function(c){return lib.hoje[c.id]||lib.antes[c.id]});
 nov.sort(function(a,b){var pa=lib?(lib.hoje[a.id]?0:1):(a.topico_id===tidHoje?0:1),pb=lib?(lib.hoje[b.id]?0:1):(b.topico_id===tidHoje?0:1);return pa-pb||new Date(a.due)-new Date(b.due)});
 var n=opts.limite||CONFIG.NOVOS_POR_MISSAO;
 return (opts.modo==='novos'?[]:rev).concat(nov.slice(0,n)).map(function(c){return c.id});
}
function gerando(){return busyLeit}

window.AUTO={avisar:avisar,CONFIG:CONFIG,iniciar:iniciar,tick:function(ms){agendar(ms==null?300:ms)},arquivoPronto:arquivoPronto,texto:texto,
 ocioso:ocioso,gerando:gerando,montarFila:montarFila,rotuloClassif:rotuloClassif,porNome:porNome,catalogo:catalogo,pendentesClassif:pendentes,
 classificarPendentes:classificarPendentes};
})();
