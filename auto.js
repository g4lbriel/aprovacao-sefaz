/* Automação do fluxo: o usuário só sobe arquivos e estuda.
   Cuida, em segundo plano, de: classificar arquivo no tópico, gerar cartões, preparar a missão do dia (e a do dia seguinte).
   Depende de pontes fornecidas por app.js (AUTO.iniciar(ponte)). Nada aqui pede toque do usuário. */
(function(){
'use strict';
var CONFIG={
 CARTOES_POR_JANELA:8,        // pedido por chamada a /api/gerar
 JANELAS_POR_TOPICO_DIA:3,    // teto de janelas (uns 10 mil caracteres) lidas por tópico em um mesmo dia
 JANELAS_POR_DIA:12,          // teto de janelas no dia, somando todos os tópicos
 NOVOS_POR_MISSAO:12,         // cartões novos que entram na fila de estudo de uma missão (os de hoje primeiro)
 ESPERA_FALHA_MS:[60000,300000,900000,1800000], // espera depois de falhas seguidas da IA
 CONFIANCA_MIN:0.6,           // abaixo disso a classificação por IA não é aceita
 TENTATIVAS_CLASSIFICAR:3,
 TRECHOS_CLASSIFICAR:6,       // primeiros trechos do arquivo enviados para classificar
 TICK_MS:60000,
 REMOVIDOS_MAX:500
};
var timerEm=0,X=null,busyCards=false,busyMissao=false,clsAtivo=false,timer=null,falha={n:0,ate:0},limiteHoje=false,haTrabalho=false,tarefaAtual='';
var STOP=/^(para|com|sobre|resumo|aula|aulas|parte|apostila|material|arquivo|capitulo|livro|prova|questoes|exercicios|nota|notas|texto|final|novo|versao)$/;

function pode(){return !!(navigator.onLine&&X&&X.tokenApp()&&X.iaPronta())}
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function tokens(s){return norm(s).split(' ').filter(function(w){return w.length>=4&&!STOP.test(w)})}
function parecido(a,b){return a===b||(a.length>=5&&b.length>=5&&(a.indexOf(b.slice(0,5))===0||b.indexOf(a.slice(0,5))===0))}
function avisar(){
 var e=document.getElementById('auto-st');if(e)e.textContent=texto();
}
function ocupado(){return busyCards||busyMissao||clsAtivo||!!(window.QB&&QB.ocupado())}
function texto(){
 if(clsAtivo)return 'Organizando os arquivos nos tópicos.';
 if(busyCards)return 'Gerando cartões em segundo plano.';
 if(haTrabalho&&limiteHoje&&!busyMissao)return 'Os cartões de hoje já foram gerados. O restante continua em outro dia.';
 if(haTrabalho&&!navigator.onLine)return 'Sem rede. Os cartões continuam sozinhos quando a conexão voltar.';
 if(haTrabalho&&X&&X.IA.est&&!X.iaPronta())return X.IA.est.configurado?'Para gerar os cartões sozinho, escolha os dois modelos em Ajustes.':'Para gerar os cartões sozinho, cadastre o token e os modelos em Ajustes.';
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

/* ---------- Dia e contadores ---------- */
function gen(){
 var S=X.S;
 if(!S.gen||typeof S.gen!=='object'||Array.isArray(S.gen))S.gen={ok:{},dia:'',n:0,t:{}};
 if(!S.gen.ok)S.gen.ok={};
 if(!S.gen.t)S.gen.t={};
 if(S.gen.dia!==X.hoje()){S.gen.dia=X.hoje();S.gen.n=0;S.gen.t={}}
 return S.gen;
}

/* ---------- Cartões em segundo plano ---------- */
function chaveJanela(J,i){var j=J.js[i];return J.tudo[j[0]].id+'..'+J.tudo[j[1]-1].id+'#'+(j[1]-j[0])}
function existentes(tid){
 var S=X.S,outros=[],doTopico=[];
 SRS.todos().forEach(function(c){(c.topico_id===tid?doTopico:outros).push(c.frente)});
 return outros.concat(S.cartRem||[],doTopico,S.vistos[tid]||[],window.QB?QB.enunciados(tid):[]).slice(-300);   // as questões do banco também entram, para o cartão não repetir uma pergunta
}
// Janelas ainda não geradas: primeiro as da missão (de hoje e de amanhã), depois os tópicos na ordem do edital.
function proximaJanela(){
 var g=gen(),S=X.S,prio=[];
 [S.done?null:S.miss,S.prox].forEach(function(m){if(m&&m.tid)prio.push({tid:m.tid,j:m.j,urgente:true})});
 var ordem=X.topicosComTexto();
 function acha(i,L){
  if(i>=L.length)return Promise.resolve(null);
  var it=L[i],tid=it.tid,nome=it.nome,disc=it.disc;
  if(!CONT.topico(tid))return acha(i+1,L);
  return X.janelasDe(tid).then(function(J){
   if(!J.js.length)return acha(i+1,L);
   if(it.urgente){
    var k=Math.min(it.j,J.js.length-1);
    if(!g.ok[chaveJanela(J,k)])return {tid:tid,idx:k,J:J,urgente:true};
    return acha(i+1,L);
   }
   for(var k2=0;k2<J.js.length;k2++){
    if(g.ok[chaveJanela(J,k2)])continue;
    if(g.n>=CONFIG.JANELAS_POR_DIA||(g.t[tid]||0)>=CONFIG.JANELAS_POR_TOPICO_DIA){limiteHoje=true;return acha(i+1,L)}
    return {tid:tid,idx:k2,J:J,urgente:false};
   }
   return acha(i+1,L);
  });
 }
 limiteHoje=false;
 var lista=prio.concat(ordem.map(function(o){return {tid:o.tid,nome:o.nome,disc:o.disc}}));
 return acha(0,lista);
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
function registrarFalha(j){
 var f=j&&j.erro;
 if(f==='sem_token'||f==='sem_modelos'||f==='nao_autorizado'||f==='rede'){falha.ate=0;return}
 falha.n++;falha.ate=Date.now()+CONFIG.ESPERA_FALHA_MS[Math.min(falha.n-1,CONFIG.ESPERA_FALHA_MS.length-1)];
}
function gerarJanela(w){
 var t=CONT.topico(w.tid),d=t&&CONT.disciplina(t.disciplina_id);
 if(!t||!d)return Promise.resolve(false);
 var j=w.J.js[w.idx],lista=w.J.tudo.slice(j[0],j[1]),chave=chaveJanela(w.J,w.idx);
 tarefaAtual=w.tid;
 return X.iaChamar({acao:'cartoes',disciplina:d.nome,topico:t.nome,trechos:lista,existentes:existentes(w.tid),quantidade:CONFIG.CARTOES_POR_JANELA},'/api/gerar').then(function(r){
  if(!r.ok){registrarFalha(r);return false}
  return adicionarCartoes(w.tid,r.cartoes||[]).then(function(n){
   var g=gen();g.ok[chave]=1;g.n++;g.t[w.tid]=(g.t[w.tid]||0)+1;falha={n:0,ate:0};
   X.save();
   // junto com os cartões, completa o banco de questões desta janela (em lotes, sem repetir os cartões)
   if(!window.QB)return true;
   return QB.gerarJanela({tid:w.tid,j:w.idx,janela:chave,trechos:lista,disciplina:d.nome,topico:t.nome,evitar:existentes(w.tid),parte:{n:w.idx+1,total:w.J.js.length}}).then(function(){return true},function(){return true});
  });
 });
}
function cartoes(){
 if(busyCards||!X)return Promise.resolve();
 return proximaJanela().then(function(w){
  haTrabalho=!!w||limiteHoje;
  if(!w||!pode()||Date.now()<falha.ate){avisar();return}
  busyCards=true;avisar();
  return gerarJanela(w).then(function(ok){
   busyCards=false;tarefaAtual='';avisar();
   // com a fila de estudo esperando cartões, atualiza a tela da sessão
   if(ok&&X.route()==='sessao'&&X.passoK()==='cards'&&!(X.S.cd.fila&&X.S.cd.fila.length))X.render(true);
   if(ok)agendar(300);else if(falha.ate>Date.now())agendar(Math.min(falha.ate-Date.now()+500,CONFIG.TICK_MS*5));
  },function(){busyCards=false;tarefaAtual='';avisar()});
 }).catch(function(){busyCards=false;avisar()});
}

/* ---------- Missão em segundo plano ---------- */
function missao(){
 var S=X.S;
 if(busyMissao||X.UI.mprom)return Promise.resolve();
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
 if(clsAtivo)return Promise.resolve();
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

/* ---------- Envio global ---------- */
function enviar(files){
 var UI=X.UI,n=files.length,ok=0,erros=[];
 UI.envio=UI.envio||[];
 function msg(t){UI.msgG=t;var e=document.getElementById('imp-msg-g');if(e)e.textContent=t}
 return CONT.semTopico().then(function(st){
  function um(i){
   if(i>=n)return;
   var f=files[i],dup=CONT.jaEnviado(f.name,f.size);
   if(dup){erros.push(f.name+': já enviado.');return um(i+1)}
   msg('Arquivo '+(i+1)+' de '+n+': '+f.name+'...');
   return CONT.importar(f,st.id,function(t){msg('Arquivo '+(i+1)+' de '+n+': '+t)},{classif:'pendente'}).then(function(a){ok++;UI.envio.unshift(a.id);UI.envio=UI.envio.slice(0,12);classificarPendentes()},function(e){erros.push(e.message)}).then(function(){return um(i+1)});
  }
  return um(0);
 }).then(function(){
  msg((ok?ok+(ok===1?' arquivo lido e guardado. ':' arquivos lidos e guardados. '):'')+erros.join(' '));
  X.rerender();agendar(300);
 },function(e){msg('Não foi possível enviar: '+(e&&e.message||'falha'));X.rerender()});
}
function rotuloClassif(a){
 var t=CONT.topico(a.topico_id),n=t?t.nome:'';
 if(a.status==='extraindo')return 'Lendo o arquivo';
 if(a.topico_id===CONT.SEM_TOPICO)return a.classif==='pendente'?'Aguardando para organizar':'Sem tópico';
 return n+({ia:' (escolhido pela IA)',nome:' (pelo nome do arquivo)',manual:''}[a.classif]||'');
}

/* ---------- Migração e ciclo ---------- */
// Sugestões antigas que ficaram esperando aprovação passam direto para a fila de estudo.
function migrarPend(){
 var S=X.S;if(!S.pend||!S.pend.length)return Promise.resolve();
 var l=S.pend.splice(0,S.pend.length),porTopico={};
 l.forEach(function(p){(porTopico[p.topico_id]=porTopico[p.topico_id]||[]).push(p)});
 return Object.keys(porTopico).reduce(function(pr,tid){return pr.then(function(){return adicionarCartoes(tid,porTopico[tid])})},Promise.resolve()).then(function(){X.save()});
}
function tick(){
 if(!X)return;
 X.virarDia();
 X.garantirIA().then(function(){
  return classificarPendentes();
 }).then(function(){
  if(clsAtivo)return;
  return Promise.all([missao(),cartoes()]);
 }).catch(function(){}).then(avisar);
}
function arquivoPronto(){agendar(1200)}
function iniciar(ponte){
 X=ponte;gen();
 migrarPend().then(function(){agendar(600)});
 window.addEventListener('online',function(){falha={n:0,ate:0};if(X.UI.mfalha)X.UI.mfalha=null;agendar(300)});
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')agendar(500)});
 setInterval(function(){if(document.visibilityState==='visible')agendar(0)},CONFIG.TICK_MS);
}
// Cartões que entram na fila do estudo: revisões vencidas e uma quantidade limitada de novos, os do tópico de hoje primeiro.
function montarFila(tidHoje){
 var v=SRS.vencidos(),rev=v.filter(function(c){return c.fsrs.reps>0}),nov=v.filter(function(c){return c.fsrs.reps===0});
 nov.sort(function(a,b){var pa=a.topico_id===tidHoje?0:1,pb=b.topico_id===tidHoje?0:1;return pa-pb||new Date(a.due)-new Date(b.due)});
 return rev.concat(nov.slice(0,CONFIG.NOVOS_POR_MISSAO)).map(function(c){return c.id});
}
function gerando(){return busyCards}

window.AUTO={CONFIG:CONFIG,iniciar:iniciar,tick:function(ms){agendar(ms==null?300:ms)},enviar:enviar,arquivoPronto:arquivoPronto,texto:texto,
 ocioso:ocioso,gerando:gerando,montarFila:montarFila,rotuloClassif:rotuloClassif,porNome:porNome,catalogo:catalogo,pendentesClassif:pendentes,
 classificarPendentes:classificarPendentes};
})();
